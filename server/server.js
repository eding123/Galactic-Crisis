'use strict';
/*
 * Galactic Crisis host server. No dependencies: Node's own http, crypto, zlib and dgram.
 *  - serves the game page, so anyone on the network can open http://HOST:7733 and play
 *  - runs the authoritative simulation and sends each player only what their faction can see
 *  - announces itself on the local network (UDP 7734) so other copies of the app list it
 *
 *   galactic-crisis                 open the game in your browser (single player, host or join)
 *   galactic-crisis --dedicated     run a headless server for online play (first player to join hosts)
 *   options: --port 7733  --name "My table"  --saves DIR  --no-open
 */
const http = require('http'), crypto = require('crypto'), zlib = require('zlib'), os = require('os');
const fs = require('fs'), path = require('path'), dgram = require('dgram'), vm = require('vm'), { exec } = require('child_process');

const VERSION = '1.2.0';
const LAN_PORT = 7734, MAX_CLIENTS = 8, AWAY_MS = 20000, TICK = 100, SNAP_MS = 250;

/* ---------- options ---------- */
const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? (argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : true) : d; };
if (opt('help')) { console.log('Galactic Crisis ' + VERSION + '\n  --dedicated   headless server for online play\n  --port N      port (default 7733)\n  --name TEXT   table name shown to other players\n  --saves DIR   folder for multiplayer saves\n  --no-open     do not open the browser'); process.exit(0); }
const DEDICATED = !!opt('dedicated');
let PORT = +opt('port', process.env.PORT || 7733);
const NO_OPEN = !!opt('no-open') || DEDICATED;
const SAVE_DIR = path.resolve(String(opt('saves', defaultSaveDir())));
function defaultSaveDir() {
  const h = os.homedir();
  if (process.platform === 'win32') return path.join(process.env.APPDATA || h, 'GalacticCrisis', 'saves');
  if (process.platform === 'darwin') return path.join(h, 'Library', 'Application Support', 'GalacticCrisis', 'saves');
  return path.join(process.env.XDG_DATA_HOME || path.join(h, '.local', 'share'), 'galactic-crisis', 'saves');
}

/* ---------- assets: embedded in the release build, read from the repo in development ---------- */
const EMBED = globalThis.__GC_EMBED || null;
const HTML = EMBED ? EMBED.html : fs.readFileSync(path.join(__dirname, '..', 'dist', 'GalacticCrisis.html'), 'utf8');
const SIMSRC = EMBED ? EMBED.sim : fs.readFileSync(path.join(__dirname, '..', 'src', 'sim.js'), 'utf8');

/* ---------- the simulation, shared with the browser ---------- */
const ctx = vm.createContext({ console });
vm.runInContext(SIMSRC + `
;globalThis.SIM={newGame,step,applyCmd,viewOf,refresh,economySec,evalTiers,endGame,normalizeG,fogSec,fogInit,buildCfg,rngMake,log,memOf,
 PK,PDEF,SIZES,YEAR,get G(){return G},set G(v){G=v},set R(v){R=v}};`, ctx, { filename: 'sim.js' });
const SIM = ctx.SIM;

/* ---------- network helpers ---------- */
function lanAddrs() {
  const out = [];
  for (const [name, list] of Object.entries(os.networkInterfaces())) for (const a of list || []) {
    if (a.family !== 'IPv4' && a.family !== 4) continue; if (a.internal) continue;
    if (/^(docker|br-|veth|vmnet|vboxnet|utun|tailscale)/i.test(name) && !/^tailscale/i.test(name)) continue;
    out.push({ ip: a.address, mask: a.netmask, name });
  }
  return out;
}
function bcastOf(ip, mask) { const a = ip.split('.').map(Number), m = mask.split('.').map(Number); return a.map((v, i) => (v & m[i]) | (~m[i] & 255)).join('.'); }
const isLoop = ip => !ip || ip === '::1' || ip.startsWith('127.') || ip === '::ffff:127.0.0.1';

/* ---------- minimal WebSocket (RFC 6455) ---------- */
const WS_GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';
function wsAccept(req, sock, onOpen) {
  const key = req.headers['sec-websocket-key'];
  if (!key) { sock.destroy(); return; }
  const acc = crypto.createHash('sha1').update(key + WS_GUID).digest('base64');
  sock.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + acc + '\r\n\r\n');
  sock.setNoDelay(true);
  const ws = { sock, ip: (req.socket.remoteAddress || '').replace('::ffff:', ''), open: true, last: Date.now(), onmsg: null, onclose: null, frag: null };
  let buf = Buffer.alloc(0);
  ws.send = data => {
    if (!ws.open) return;
    const isBin = Buffer.isBuffer(data); const p = isBin ? data : Buffer.from(data);
    let h;
    if (p.length < 126) { h = Buffer.alloc(2); h[1] = p.length; }
    else if (p.length < 65536) { h = Buffer.alloc(4); h[1] = 126; h.writeUInt16BE(p.length, 2); }
    else { h = Buffer.alloc(10); h[1] = 127; h.writeBigUInt64BE(BigInt(p.length), 2); }
    h[0] = 0x80 | (isBin ? 2 : 1);
    try { sock.write(Buffer.concat([h, p])); } catch (e) { ws.kill(); }
  };
  ws.ctrl = (op, p) => { if (!ws.open) return; p = p || Buffer.alloc(0); const h = Buffer.from([0x80 | op, p.length]); try { sock.write(Buffer.concat([h, p])); } catch (e) {} };
  ws.kill = () => { if (!ws.open) return; ws.open = false; try { sock.destroy(); } catch (e) {} if (ws.onclose) ws.onclose(); };
  ws.close = () => { if (!ws.open) return; ws.ctrl(8); ws.open = false; setTimeout(() => { try { sock.end(); } catch (e) {} }, 50); if (ws.onclose) ws.onclose(); };
  sock.on('data', d => {
    ws.last = Date.now(); buf = Buffer.concat([buf, d]);
    while (buf.length >= 2) {
      const fin = buf[0] & 0x80, op = buf[0] & 0x0f, masked = buf[1] & 0x80; let len = buf[1] & 0x7f, off = 2;
      if (len === 126) { if (buf.length < 4) return; len = buf.readUInt16BE(2); off = 4; }
      else if (len === 127) { if (buf.length < 10) return; const big = buf.readBigUInt64BE(2); if (big > 1048576n) { ws.kill(); return; } len = Number(big); off = 10; }
      if (len > 1048576) { ws.kill(); return; }
      const mo = off; if (masked) off += 4;
      if (buf.length < off + len) return;
      let p = buf.subarray(off, off + len);
      if (masked) { const m = buf.subarray(mo, mo + 4); p = Buffer.from(p); for (let i = 0; i < p.length; i++) p[i] ^= m[i & 3]; }
      buf = buf.subarray(off + len);
      if (op === 8) { ws.close(); return; }
      if (op === 9) { ws.ctrl(10, p); continue; }
      if (op === 10) continue;
      if (op === 1 || op === 2) { if (fin) { if (ws.onmsg) ws.onmsg(p.toString()); } else ws.frag = [p]; continue; }
      if (op === 0 && ws.frag) { ws.frag.push(p); if (fin) { const all = Buffer.concat(ws.frag); ws.frag = null; if (all.length < 1048576 && ws.onmsg) ws.onmsg(all.toString()); } }
    }
  });
  sock.on('close', () => ws.kill()); sock.on('error', () => ws.kill());
  onOpen(ws);
}

/* ---------- room: one table per server ---------- */
const room = { open: DEDICATED, name: String(opt('name', DEDICATED ? 'Galactic Crisis server' : '')), host: null, players: new Map(), size: 'large', fog: true,
  started: false, G: null, paused: null, speed: 1, load: null, id: crypto.randomBytes(4).toString('hex'), autoT: 0 };
let nextPid = 1;
const conns = new Set();
const seatOf = p => p.seat ? SIM.PK.indexOf(p.seat) : -1;
const send = (ws, m) => ws && ws.open && ws.send(JSON.stringify(m));
const note = (p, text, bad) => send(p.ws, { t: 'note', text, bad: !!bad });
function each(fn) { for (const p of room.players.values()) fn(p); }
function sysChat(text) { const m = { t: 'chat', pid: 0, name: '', text, time: Date.now() }; each(p => send(p.ws, m)); }
function useG(fn) { return fn(SIM); } // all sim calls run on room.G
function bindG() { SIM.G = room.G; }

function publicRoom() {
  const port = PORT;
  const addr = lanAddrs().map(a => a.ip + ':' + port);
  return {
    name: room.name, host: room.host, size: room.size, fog: room.fog, started: room.started, ver: VERSION, dedicated: DEDICATED,
    addr, paused: room.paused, speed: room.speed, over: !!(room.G && room.G.over),
    year: room.G ? Math.floor(room.G.t / SIM.YEAR) : 0,
    load: room.load ? { name: room.load.file, year: room.load.meta.year, size: room.load.meta.size } : null,
    saves: listSaves().slice(0, 12),
    players: [...room.players.values()].map(p => ({ pid: p.pid, name: p.name, seat: p.seat, ready: p.ready, conn: !!(p.ws && p.ws.open), ai: room.started && p.seat && room.G ? !room.G.humans.includes(seatOf(p)) : false }))
  };
}
function pushLobby() { const r = publicRoom(); each(p => send(p.ws, { t: 'lobby', room: r })); }

/* ---------- saves ---------- */
function listSaves() {
  try { return fs.readdirSync(SAVE_DIR).filter(f => f.endsWith('.json')).map(f => { const st = fs.statSync(path.join(SAVE_DIR, f)); let meta = {}; try { meta = JSON.parse(fs.readFileSync(path.join(SAVE_DIR, f), 'utf8')).meta || {}; } catch (e) {} return { file: f, date: st.mtimeMs, year: meta.year, size: meta.size, players: meta.players }; }).sort((a, b) => b.date - a.date); } catch (e) { return []; }
}
function saveGame(name) {
  if (!room.G) return false;
  try {
    fs.mkdirSync(SAVE_DIR, { recursive: true });
    const G = room.G;
    const names = {}; each(p => { if (p.seat) names[p.seat] = p.name; });
    const data = { meta: { year: Math.floor(G.t / SIM.YEAR), size: SIM.SIZES[G.size].label, date: Date.now(), v: 2, mp: true, players: Object.entries(names).map(([k, n]) => n + ' (' + G.fac[SIM.PK.indexOf(k)].name + ')').join(', ') },
      G: JSON.parse(JSON.stringify(G, (k, v) => (k && k[0] === '_') ? undefined : v)) };
    fs.writeFileSync(path.join(SAVE_DIR, name + '.json'), JSON.stringify(data));
    return true;
  } catch (e) { console.error('save failed', e.message); return false; }
}

/* ---------- starting and running a game ---------- */
function startGame() {
  const seated = [...room.players.values()].filter(p => p.seat);
  const keys = seated.map(p => p.seat);
  if (room.load) {
    SIM.G = room.load.G; const G = SIM.G; SIM.buildCfg(G.size || 'classic'); SIM.R = SIM.rngMake(G.seed + Math.floor(G.t));
    SIM.normalizeG(); G.humans = keys.map(k => SIM.PK.indexOf(k)); G.human = G.humans[0];
    if (G.fog) { G.mem = G.mem || {}; for (const h of G.humans) if (!G.mem[h]) G.mem[h] = G.sys.map(SIM.memOf); }
    G.over = false; G.cards = G.cards.filter(c => G.humans.includes(c.to));
    SIM.refresh(); SIM.economySec(); SIM.fogSec();
  } else {
    SIM.newGame((Date.now() % 100000) + 1, keys, room.size, { fog: room.fog }); SIM.refresh(); SIM.economySec(); SIM.fogSec();
  }
  room.G = SIM.G; room.G.speed = 1; room.speed = 1; room.paused = null; room.started = true; room.load = null; room.autoT = 0;
  for (const p of seated) SIM.log(p.name + ' commands ' + room.G.fac[seatOf(p)].name + '.', 'info', -1, [seatOf(p)]);
  const stat = staticOf(room.G);
  each(p => { p.ready = false; if (p.seat && p.ws) sendStart(p, stat); });
  pushLobby(); snapAll(true);
}
function staticOf(G) { return { sys: G.sys.map(s => ({ x: s.x, y: s.y, name: s.name, adj: s.adj, reg: s.reg })), lanes: G.lanes }; }
function sendStart(p, stat) { send(p.ws, { t: 'start', me: seatOf(p), size: room.G.size, stat: stat || staticOf(room.G) }); p.snapN = 0; }
function viewFor(p) {
  bindG(); const V = SIM.viewOf(seatOf(p));
  for (const s of V.sys) { delete s.x; delete s.y; delete s.name; delete s.adj; delete s.reg; }
  delete V.lanes; return V;
}
function snapAll(force) {
  if (!room.started || !room.G) return;
  const cache = new Map();
  each(p => {
    if (!p.seat || !p.ws || !p.ws.open) return;
    if (!force && p.ws.sock.writableLength > 2e6) return;
    const k = seatOf(p) + (p.z ? 'z' : 'j');
    let payload = cache.get(k);
    if (!payload) {
      const json = JSON.stringify({ t: 'snap', v: viewFor(p), paused: room.paused });
      payload = p.z ? zlib.deflateRawSync(json, { level: 4 }) : json; cache.set(k, payload);
    }
    p.ws.send(payload);
  });
}
let lastSnap = 0, dirty = false;
function tick() {
  const now = Date.now();
  if (room.started && room.G) {
    bindG(); const G = room.G;
    // players away for too long hand their faction to the AI until they come back
    each(p => {
      if (!p.seat) return; const s = seatOf(p); const away = !(p.ws && p.ws.open);
      if (away && now - (p.goneAt || now) > AWAY_MS && G.humans.includes(s)) { G.humans = G.humans.filter(h => h !== s); SIM.log(p.name + ' is away. The AI takes command of ' + G.fac[s].name + '.', 'info', -1, [s]); pushLobby(); }
    });
    const anyone = [...room.players.values()].some(p => p.seat && p.ws && p.ws.open);
    if (!G.over && !room.paused && anyone) {
      G.speed = room.speed;
      const before = G.t;
      for (let k = 0; k < room.speed; k++) { SIM.step(0.1); if (G.over) break; }
      room.autoT += G.t - before; if (room.autoT >= 54) { room.autoT = 0; saveGame('autosave'); }
      if (G.over) { dirty = true; saveGame('last-finished'); pushLobby(); }
    } else G.speed = 0;
    if (dirty || now - lastSnap >= SNAP_MS) { snapAll(dirty); lastSnap = now; dirty = false; }
  }
  // tidy up tables nobody is at any more
  if (room.open && room.players.size) {
    const gone = [...room.players.values()].filter(p => !(p.ws && p.ws.open));
    if (!room.started) for (const p of gone) if (now - (p.goneAt || now) > 30000) dropPlayer(p, ' left.');
    if (room.started && gone.length === room.players.size && gone.every(p => now - (p.goneAt || now) > 600000)) { for (const p of gone) room.players.delete(p.pid); resetRoom(); }
  }
  for (const ws of conns) { if (now - ws.last > 45000) ws.kill(); else if (now - ws.last > 15000) ws.ctrl(9); }
}
setInterval(() => { try { tick(); } catch (e) { console.error('tick failed', e); } }, TICK);

/* ---------- messages from players ---------- */
function onHello(ws, m) {
  if (typeof m.ver !== 'string' || m.ver.split('.').slice(0, 2).join('.') !== VERSION.split('.').slice(0, 2).join('.')) { send(ws, { t: 'reject', why: 'Version mismatch: the host runs ' + VERSION + ', you run ' + (m.ver || '?') + '.' }); ws.close(); return null; }
  const token = String(m.token || '').slice(0, 64), name = cleanName(m.name);
  let p = [...room.players.values()].find(x => x.token === token);
  if (!room.open) {
    if (m.create && (DEDICATED || isLoop(ws.ip))) { room.open = true; room.host = null; if (!room.name) room.name = name + '’s table'; }
    else { send(ws, { t: 'reject', why: 'No game is being hosted at this address right now.' }); ws.close(); return null; }
  }
  if (p) { if (p.ws && p.ws !== ws) { const old = p.ws; p.ws = null; old.close(); } }
  else {
    if (room.players.size >= MAX_CLIENTS) { send(ws, { t: 'reject', why: 'This table is full.' }); ws.close(); return null; }
    p = { pid: nextPid++, token, name, seat: null, ready: false, ws: null, chatT: [] };
    room.players.set(p.pid, p);
    sysChat(name + ' joined.');
  }
  p.ws = ws; p.name = name; p.z = !!m.z; p.goneAt = 0;
  if (room.host == null || !room.players.has(room.host) || (m.create && isLoop(ws.ip) && !DEDICATED)) room.host = p.pid;
  send(ws, { t: 'welcome', pid: p.pid });
  if (room.started && room.G && p.seat) {
    const s = seatOf(p); bindG();
    if (!room.G.humans.includes(s) && room.G.fac[s].alive) { room.G.humans.push(s); SIM.log(p.name + ' returns to command ' + room.G.fac[s].name + '.', 'info', -1, [s]); }
    sendStart(p); dirty = true;
  }
  pushLobby();
  return p;
}
function cleanName(n) { n = String(n || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 20); return n || 'Commander'; }
function onMsg(p, m) {
  const host = p.pid === room.host; const G = room.G;
  switch (m.t) {
    case 'seat': {
      const k = m.k == null ? null : String(m.k);
      if (k !== null && !SIM.PK.includes(k)) return;
      if (room.started) {
        if (k === null) return note(p, 'Leave the game from the menu instead', true);
        if (p.seat) return note(p, 'You already command a faction', true);
        if ([...room.players.values()].some(o => o.seat === k)) return note(p, 'That faction is taken', true);
        bindG(); const s = SIM.PK.indexOf(k); if (!G.fac[s].alive) return note(p, 'That faction has fallen', true);
        p.seat = k; G.humans.push(s); if (G.fog) { G.mem = G.mem || {}; if (!G.mem[s]) G.mem[s] = G.sys.map(SIM.memOf); SIM.fogSec(); }
        G.cards = G.cards.filter(c => c.to !== s);
        SIM.log(p.name + ' takes command of ' + G.fac[s].name + '.', 'info', -1, [s]); sendStart(p); pushLobby(); dirty = true; return;
      }
      if (k && [...room.players.values()].some(o => o !== p && o.seat === k)) return note(p, 'That faction is taken', true);
      p.seat = k; p.ready = false; pushLobby(); return;
    }
    case 'ready': if (!room.started) { p.ready = !!m.v; pushLobby(); } return;
    case 'opt': if (!host || room.started) return;
      if (m.size && SIM.SIZES[m.size]) room.size = String(m.size);
      if (typeof m.fog === 'boolean') room.fog = m.fog;
      if (typeof m.name === 'string') room.name = cleanName(m.name) || room.name;
      if (m.load !== undefined) {
        if (!m.load) room.load = null;
        else { const f = path.basename(String(m.load)); try { const d = JSON.parse(fs.readFileSync(path.join(SAVE_DIR, f), 'utf8')); room.load = { file: f, meta: d.meta, G: d.G }; room.size = d.G.size; room.fog = !!d.G.fog; } catch (e) { note(p, 'Could not read that save', true); } }
      }
      each(o => { o.ready = false; }); pushLobby(); return;
    case 'start': {
      if (!host || room.started) return;
      const why = startBlock(); if (why) return note(p, why, true);
      try { startGame(); } catch (e) { console.error(e); note(p, 'Could not start: ' + e.message, true); }
      return;
    }
    case 'cmd': {
      if (!room.started || !G || !p.seat) return;
      bindG(); const s = seatOf(p);
      if (!G.humans.includes(s)) G.humans.push(s);
      const r = SIM.applyCmd(s, m.c && typeof m.c === 'object' ? m.c : {});
      send(p.ws, { t: 'res', rid: m.rid, r: { ok: !!r.ok, why: r.why || '', msg: r.msg || '', snd: r.snd || '', id: r.id || 0 } });
      if (r.ok) { SIM.refresh(); dirty = true; }
      return;
    }
    case 'speed': if (host && room.started && [1, 2, 3].includes(m.s)) { room.speed = m.s; dirty = true; pushLobby(); } return;
    case 'pause': {
      if (!room.started || !p.seat || !G || G.over) return;
      if (m.v && !room.paused) { room.paused = p.name; sysChat('Paused by ' + p.name + '.'); }
      else if (!m.v && room.paused) { room.paused = null; sysChat(p.name + ' resumed the game.'); }
      dirty = true; pushLobby(); return;
    }
    case 'chat': {
      const text = String(m.text || '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, 240); if (!text) return;
      const now = Date.now(); p.chatT = p.chatT.filter(t => now - t < 5000); if (p.chatT.length >= 5) return note(p, 'Slow down', true); p.chatT.push(now);
      const msg = { t: 'chat', pid: p.pid, name: p.name, seat: p.seat, text, time: now }; each(o => send(o.ws, msg)); return;
    }
    case 'save': if (!host || !G) return; { const ok = saveGame('table-' + new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')); note(p, ok ? 'Game saved on the host' : 'Could not save', !ok); pushLobby(); } return;
    case 'end': if (!host || !G || G.over) return; bindG(); SIM.endGame(); dirty = true; sysChat(p.name + ' ended the game.'); pushLobby(); return;
    case 'lobby': if (!host || !room.started) return; if (G && !G.over && !m.force) return; room.started = false; room.G = null; room.paused = null; each(o => { o.ready = false; if (o.seat && !o.ws) room.players.delete(o.pid); }); pushLobby(); return;
    case 'kick': { if (!host) return; const o = room.players.get(+m.pid); if (!o || o === p) return; send(o.ws, { t: 'reject', why: 'The host removed you from the table.' }); dropPlayer(o, ' was removed by the host.'); return; }
    case 'host': { if (!host) return; const o = room.players.get(+m.pid); if (o && o.ws) { room.host = o.pid; sysChat(o.name + ' is now the host.'); pushLobby(); } return; }
    case 'leave': dropPlayer(p, ' left.'); return;
  }
}
function startBlock() {
  const ps = [...room.players.values()];
  const seated = ps.filter(p => p.seat);
  if (!seated.length) return 'Take a faction first';
  const loose = ps.filter(p => !p.seat && p.ws && p.ws.open); if (loose.length) return 'Waiting for ' + loose[0].name + ' to pick a faction';
  const nr = seated.filter(p => p.pid !== room.host && !p.ready && p.ws && p.ws.open); if (nr.length) return 'Waiting for ' + nr[0].name + ' to be ready';
  return '';
}
function dropPlayer(p, why) {
  room.players.delete(p.pid);
  if (p.ws) { const w = p.ws; p.ws = null; setTimeout(() => w.close(), 100); }
  if (room.started && room.G && p.seat) { bindG(); const s = seatOf(p); if (room.G.humans.includes(s)) { room.G.humans = room.G.humans.filter(h => h !== s); SIM.log(p.name + ' left. The AI takes command of ' + room.G.fac[s].name + '.', 'info', -1, [s]); } dirty = true; }
  sysChat(p.name + why);
  if (room.host === p.pid) { const next = [...room.players.values()].find(o => o.ws && o.seat) || [...room.players.values()].find(o => o.ws); room.host = next ? next.pid : null; if (next) sysChat(next.name + ' is now the host.'); }
  if (!room.players.size) resetRoom();
  pushLobby();
}
function resetRoom() {
  if (room.started && room.G && !room.G.over) saveGame('autosave');
  room.started = false; room.G = null; room.paused = null; room.load = null; room.host = null; room.open = DEDICATED; if (!DEDICATED) room.name = String(opt('name', ''));
}

/* ---------- HTTP ---------- */
let lan = new Map();
const server = http.createServer((req, res) => {
  const u = req.url.split('?')[0];
  const sec = { 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store' };
  if (u === '/' || u === '/index.html') { res.writeHead(200, Object.assign({ 'Content-Type': 'text/html; charset=utf-8' }, sec)); res.end(HTML); return; }
  if (u === '/api/info') { res.writeHead(200, Object.assign({ 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }, sec)); res.end(JSON.stringify({ app: !DEDICATED, dedicated: DEDICATED, version: VERSION, port: PORT, open: room.open, started: room.started, name: room.name, players: room.players.size, addr: lanAddrs().map(a => a.ip + ':' + PORT) })); return; }
  if (u === '/api/lan') { const now = Date.now(); for (const [k, v] of lan) if (now - v.seen > 7000) lan.delete(k); res.writeHead(200, Object.assign({ 'Content-Type': 'application/json' }, sec)); res.end(JSON.stringify([...lan.values()])); return; }
  if (u === '/health') { res.writeHead(200); res.end('ok'); return; }
  if (u === '/favicon.ico') { res.writeHead(204); res.end(); return; }
  res.writeHead(404); res.end();
});
server.on('upgrade', (req, sock) => {
  if (req.url.split('?')[0] !== '/ws') { sock.destroy(); return; }
  if (conns.size > 32) { sock.destroy(); return; }
  wsAccept(req, sock, ws => {
    conns.add(ws); let p = null;
    ws.onmsg = txt => {
      let m; try { m = JSON.parse(txt); } catch (e) { return; }
      if (!m || typeof m !== 'object') return;
      try {
        if (!p) { if (m.t === 'hello') p = onHello(ws, m); return; }
        if (p.ws !== ws) return;
        onMsg(p, m);
      } catch (e) { console.error('message failed', m && m.t, e); }
    };
    ws.onclose = () => { conns.delete(ws); if (p && p.ws === ws) { p.ws = null; p.goneAt = Date.now(); if (room.players.has(p.pid)) { if (!room.started && !p.seat) { dropPlayer(p, ' left.'); return; } sysChat(p.name + ' lost connection.'); pushLobby(); } } };
  });
});

/* ---------- LAN discovery ---------- */
let udp = null;
function startLan() {
  try {
    udp = dgram.createSocket({ type: 'udp4', reuseAddr: true });
    udp.on('error', () => { try { udp.close(); } catch (e) {} udp = null; });
    udp.on('message', (buf, rinfo) => {
      let m; try { m = JSON.parse(buf.toString()); } catch (e) { return; }
      if (!m || m.gc !== 1 || m.id === room.id) return;
      const key = rinfo.address + ':' + m.port;
      lan.set(key, { addr: key, name: String(m.name || '').slice(0, 40), players: +m.players || 0, started: !!m.started, ver: String(m.ver || ''), seen: Date.now(), dedicated: !!m.dedicated });
    });
    udp.bind(LAN_PORT, () => { try { udp.setBroadcast(true); } catch (e) {} });
    setInterval(() => {
      if (!udp || !room.open) return;
      const msg = Buffer.from(JSON.stringify({ gc: 1, id: room.id, name: room.name, port: PORT, players: [...room.players.values()].filter(p => p.ws).length, started: room.started, ver: VERSION, dedicated: DEDICATED }));
      const targets = new Set(['255.255.255.255']); for (const a of lanAddrs()) targets.add(bcastOf(a.ip, a.mask));
      for (const t of targets) udp.send(msg, LAN_PORT, t, () => {});
    }, 2000);
  } catch (e) { udp = null; }
}

/* ---------- boot ---------- */
function openBrowser(url) {
  const cmd = process.platform === 'win32' ? 'start "" "' + url + '"' : process.platform === 'darwin' ? 'open "' + url + '"' : 'xdg-open "' + url + '"';
  exec(cmd, () => {});
}
function probe(port) {
  return new Promise(res => { const r = http.get({ host: '127.0.0.1', port, path: '/api/info', timeout: 800 }, x => { let b = ''; x.on('data', d => b += d); x.on('end', () => { try { res(JSON.parse(b)); } catch (e) { res(null); } }); }); r.on('error', () => res(null)); r.on('timeout', () => { r.destroy(); res(null); }); });
}
async function listen(tries) {
  server.once('error', async e => {
    if (e.code === 'EADDRINUSE') {
      const info = await probe(PORT);
      if (info && info.version && !DEDICATED) { console.log('Galactic Crisis is already running on port ' + PORT + '. Opening it.'); if (!NO_OPEN) openBrowser('http://localhost:' + PORT + '/'); setTimeout(() => process.exit(0), 300); return; }
      if (tries > 0 && !opt('port')) { PORT++; return listen(tries - 1); }
    }
    console.error('Could not start the server: ' + e.message); process.exit(1);
  });
  server.listen(PORT, '0.0.0.0', () => {
    const lines = lanAddrs().map(a => '    http://' + a.ip + ':' + PORT + '/');
    console.log('\n  GALACTIC CRISIS ' + VERSION + (DEDICATED ? '  ·  dedicated server' : '') + '\n');
    console.log('  Play on this computer:   http://localhost:' + PORT + '/');
    if (lines.length) console.log('  Others on your network:\n' + lines.join('\n'));
    console.log('  Saves:                   ' + SAVE_DIR);
    console.log('\n  Keep this window open while you play. Close it (or press Ctrl+C) to quit.\n');
    startLan();
    if (!NO_OPEN) openBrowser('http://localhost:' + PORT + '/');
  });
}
process.on('SIGINT', () => { if (room.started && room.G && !room.G.over) saveGame('autosave'); process.exit(0); });
process.on('SIGTERM', () => { if (room.started && room.G && !room.G.over) saveGame('autosave'); process.exit(0); });
listen(8);
