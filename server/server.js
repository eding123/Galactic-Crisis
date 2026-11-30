'use strict';
/*
 * Galactic Crisis host server. No dependencies: Node's own http, crypto, zlib and dgram.
 *  - serves the game page, so anyone on the network can open http://HOST:7733 and play
 *  - runs the authoritative simulation and sends each player only what their faction can see
 *  - announces itself on the local network (UDP 7734) so other copies of the app list it
 *  - a dedicated server holds several tables at once; each table runs its own copy of the simulation
 *
 *   galactic-crisis                 open the game in your browser (single player, host or join)
 *   galactic-crisis --dedicated     run a headless server for online play (players open or join tables)
 *   options: --port 7733  --name "My server"  --saves DIR  --tables 6  --no-open
 */
const http = require('http'), crypto = require('crypto'), zlib = require('zlib'), os = require('os');
const fs = require('fs'), path = require('path'), dgram = require('dgram'), vm = require('vm'), { exec } = require('child_process');

const VERSION = '1.3.0';
const ICON_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0b1326"/><path d="M11 44L9 19L22 31L32 11L42 31L55 19L53 44Z" fill="#ffd56b"/><path d="M32 11L29 26L34.5 33L30 44" fill="none" stroke="#0b1326" stroke-width="3.4" stroke-linejoin="round"/><rect x="11" y="47.5" width="42" height="6" rx="2.5" fill="#ffd56b"/></svg>';
const LAN_PORT = 7734, MAX_CLIENTS = 8, AWAY_MS = 20000, TICK = 100, SNAP_MS = 250;
const MAX_MSG = 65536;              // largest message a client may send (bytes); real ones are under 2 KB
const MAX_FRAGS = 16;               // pieces one message may be split into
const MAX_TABLES_PER_IP = 2, START_GAP_MS = 2000, SAVES_PER_IP_DAY = 12, MAX_KEPT_SAVES = 400;
const MAX_CONNS = 256, MAX_PER_IP = 12;
const HELLO_MS = 8000, PICK_MS = 180000; // time to say hello / to pick a table
const RATE = 30, BURST = 90;        // messages per second per connection, and the burst allowed
const KEEP_TABLE_SAVES = 3, MAX_SAVES = 200, SAVE_GAP_MS = 60000, PAUSE_GAP_MS = 15000;

/* ---------- options ---------- */
const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? (argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : true) : d; };
if (opt('help')) { console.log('Galactic Crisis ' + VERSION + '\n  --dedicated   headless server for online play\n  --port N      port (default 7733)\n  --name TEXT   server name shown to players\n  --tables N    most tables a dedicated server runs at once (default 6)\n  --saves DIR   folder for multiplayer saves\n  --no-open     do not open the browser'); process.exit(0); }
const DEDICATED = !!opt('dedicated');
let PORT = +opt('port', process.env.PORT || 7733);
const NO_OPEN = !!opt('no-open') || DEDICATED;
const MAX_TABLES = Math.max(1, Math.min(32, +opt('tables', 6) || 6));
const SAVE_DIR = path.resolve(String(opt('saves', defaultSaveDir())));
const SERVER_NAME = String(opt('name', DEDICATED ? 'Galactic Crisis server' : '')).replace(/[\u0000-\u001f<>]/g, '').slice(0, 40);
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

/* ---------- the simulation, shared with the browser: one isolated copy per table ---------- */
const SIM_SCRIPT = new vm.Script(SIMSRC + `
;globalThis.SIM={newGame,step,applyCmd,viewOf,refresh,economySec,evalTiers,endGame,normalizeG,fogSec,fogInit,buildCfg,rngMake,log,memOf,
 PK,PDEF,SIZES,YEAR,get G(){return G},set G(v){G=v},set R(v){R=v}};`, { filename: 'sim.js' });
function makeSim() { const ctx = vm.createContext({ console }); SIM_SCRIPT.runInContext(ctx); return ctx.SIM; }
const SIM0 = makeSim(); // constants only (faction keys, sizes, year length)
const hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

/* ---------- network helpers ---------- */
function lanAddrs() {
  const out = []; let ifs = {};
  try { ifs = os.networkInterfaces(); } catch (e) {} // sandboxed services may not list interfaces
  for (const [name, list] of Object.entries(ifs)) for (const a of list || []) {
    if (a.family !== 'IPv4' && a.family !== 4) continue; if (a.internal) continue;
    if (/^(docker|br-|veth|vmnet|vboxnet|utun|tailscale)/i.test(name) && !/^tailscale/i.test(name)) continue;
    out.push({ ip: a.address, mask: a.netmask, name });
  }
  return out;
}
function bcastOf(ip, mask) { const a = ip.split('.').map(Number), m = mask.split('.').map(Number); return a.map((v, i) => (v & m[i]) | (~m[i] & 255)).join('.'); }
const isLoop = ip => !ip || ip === '::1' || ip.startsWith('127.') || ip === '::ffff:127.0.0.1';
// The address a player really connects from. Behind a local reverse proxy (nginx, Cloudflare) trust its header.
function clientIp(req) {
  const ip = (req.socket.remoteAddress || '').replace('::ffff:', '');
  if (!isLoop(ip)) return ip;
  const h = req.headers['cf-connecting-ip'] || req.headers['x-real-ip'] || String(req.headers['x-forwarded-for'] || '').split(',')[0];
  return String(h || ip).trim().slice(0, 64) || ip;
}
// A browser page may only claim the local host's rights when it was served by this same server.
function sameOrigin(req) {
  if (!hostIsMine(req.headers.host)) return false;
  const o = req.headers.origin; if (!o) return true;
  try { return new URL(o).host === req.headers.host; } catch (e) { return false; }
}
function hostIsMine(h) {
  if (typeof h !== 'string') return false;
  const name = h.replace(/:\d+$/, '').replace(/^\[|\]$/g, '').toLowerCase();
  return name === 'localhost' || name === '::1' || name.startsWith('127.') || name === os.hostname().toLowerCase() || lanAddrs().some(a => a.ip === name);
}

/* ---------- minimal WebSocket (RFC 6455) ---------- */
const WS_GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';
let dropLogT = 0, dropLogN = 0;
function dropLog(why, ip) { const now = Date.now(); if (now - dropLogT > 60000) { dropLogT = now; dropLogN = 0; } if (++dropLogN <= 20) console.log('[drop] ' + why + ' ' + String(ip || '').replace(/(\.\d+|:[0-9a-f]*)$/i, '.x')); }
function wsAccept(req, sock, onOpen) {
  const key = req.headers['sec-websocket-key'];
  if (!key) { sock.destroy(); return; }
  const acc = crypto.createHash('sha1').update(key + WS_GUID).digest('base64');
  sock.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + acc + '\r\n\r\n');
  sock.setNoDelay(true);
  const ws = { sock, ip: (req.socket.remoteAddress || '').replace('::ffff:', ''), cip: clientIp(req), local: sameOrigin(req), open: true, last: Date.now(), born: Date.now(),
    onmsg: null, onclose: null, frag: null, fragLen: 0, tokens: BURST, tokT: Date.now() };
  let buf = Buffer.alloc(0);
  ws.send = data => {
    if (!ws.open) return;
    if (sock.writableLength > 8e6) { ws.kill('not reading'); return; }
    const isBin = Buffer.isBuffer(data); const p = isBin ? data : Buffer.from(data);
    let h;
    if (p.length < 126) { h = Buffer.alloc(2); h[1] = p.length; }
    else if (p.length < 65536) { h = Buffer.alloc(4); h[1] = 126; h.writeUInt16BE(p.length, 2); }
    else { h = Buffer.alloc(10); h[1] = 127; h.writeBigUInt64BE(BigInt(p.length), 2); }
    h[0] = 0x80 | (isBin ? 2 : 1);
    try { sock.write(Buffer.concat([h, p])); } catch (e) { ws.kill(); }
  };
  ws.ctrl = (op, p) => { if (!ws.open) return; p = p || Buffer.alloc(0); if (p.length > 125) p = p.subarray(0, 125); const h = Buffer.from([0x80 | op, p.length]); try { sock.write(Buffer.concat([h, p])); } catch (e) {} };
  ws.kill = why => { if (!ws.open) return; if (why) dropLog(why, ws.cip); ws.open = false; ws.frag = null; try { sock.destroy(); } catch (e) {} if (ws.onclose) ws.onclose(); };
  ws.close = () => { if (!ws.open) return; ws.ctrl(8); ws.open = false; ws.frag = null; setTimeout(() => { try { sock.end(); } catch (e) {} }, 50); if (ws.onclose) ws.onclose(); };
  // a flood of messages closes the connection instead of slowing everyone down
  ws.spend = () => { const now = Date.now(); ws.tokens = Math.min(BURST, ws.tokens + (now - ws.tokT) * RATE / 1000); ws.tokT = now; if (ws.tokens < 1) { ws.kill('message flood'); return false; } ws.tokens--; return true; };
  sock.on('data', d => {
    ws.last = Date.now();
    if (buf.length + d.length > MAX_MSG + 64) { ws.kill('buffer too large'); return; }
    buf = buf.length ? Buffer.concat([buf, d]) : d;
    while (ws.open && buf.length >= 2) {
      const fin = buf[0] & 0x80, op = buf[0] & 0x0f, masked = buf[1] & 0x80; let len = buf[1] & 0x7f, off = 2;
      if (len === 126) { if (buf.length < 4) return; len = buf.readUInt16BE(2); off = 4; }
      else if (len === 127) { if (buf.length < 10) return; const big = buf.readBigUInt64BE(2); if (big > BigInt(MAX_MSG)) { ws.kill('frame too large'); return; } len = Number(big); off = 10; }
      if (len > MAX_MSG) { ws.kill('frame too large'); return; }
      if (op >= 8 && (len > 125 || !fin)) { ws.kill('bad control frame'); return; }
      const mo = off; if (masked) off += 4;
      if (buf.length < off + len) return;
      let p = buf.subarray(off, off + len);
      if (masked) { const m = buf.subarray(mo, mo + 4); p = Buffer.from(p); for (let i = 0; i < p.length; i++) p[i] ^= m[i & 3]; }
      buf = buf.subarray(off + len);
      if (op === 8) { ws.close(); return; }
      if (op === 9) { if (ws.spend()) ws.ctrl(10, p); continue; }
      if (op === 10) { if (!ws.spend()) return; continue; }
      if (op === 1 || op === 2) {
        if (ws.frag) { ws.kill('message inside message'); return; } // a new message may not start inside another
        if (fin) { if (ws.onmsg) ws.onmsg(p.toString()); } else { ws.frag = [p]; ws.fragLen = p.length; }
        continue;
      }
      if (op === 0) {
        if (!ws.frag) { ws.kill('stray continuation'); return; }
        if (ws.frag.length >= MAX_FRAGS) { ws.kill('message in too many pieces'); return; }
        if (!ws.spend()) return;
        ws.fragLen += p.length; if (ws.fragLen > MAX_MSG) { ws.kill('message too large'); return; } // the whole message counts, not each piece
        ws.frag.push(p);
        if (fin) { const all = Buffer.concat(ws.frag); ws.frag = null; ws.fragLen = 0; if (ws.onmsg) ws.onmsg(all.toString()); }
        continue;
      }
      ws.kill('unknown opcode ' + op); return; // unknown opcode
    }
  });
  sock.on('close', () => { if (ws.open && Date.now() - ws.born < 5000) dropLog('player closed after ' + (Date.now() - ws.born) + ' ms' + (ws.player ? '' : ' (no table yet)'), ws.cip); ws.kill(); }); sock.on('error', e => ws.kill('socket error ' + (e && e.code)));
  onOpen(ws);
}

/* ---------- tables ---------- */
const rooms = new Map();
let nextPid = 1;
const conns = new Set();
// Room codes: 4 characters, no look-alikes (0/O, 1/I), easy to read out or type.
const CODE_CH = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function roomCode() { for (;;) { const b = crypto.randomBytes(4); let c = ''; for (const x of b) c += CODE_CH[x % 32]; if (!rooms.has(c)) return c; } }
const findRoom = code => { const k = String(code).toUpperCase().replace(/[^A-Z0-9]/g, ''); return k ? [...rooms.values()].find(x => x.id.toUpperCase() === k) : null; };
function makeRoom(name, open, ownerIp) {
  const r = { id: roomCode(), name, open, ownerIp: ownerIp || '', flipT: 0, host: null, players: new Map(), size: 'large', fog: true,
    started: false, G: null, sim: makeSim(), paused: null, speed: 1, load: null, autoT: 0, lastSnap: 0, dirty: false, saveT: 0, born: Date.now() };
  rooms.set(r.id, r); return r;
}
// A desktop host has exactly one table; a dedicated server opens tables on demand.
const MAIN = DEDICATED ? null : makeRoom(SERVER_NAME, false);
const seatOf = p => p.seat ? SIM0.PK.indexOf(p.seat) : -1;
const send = (ws, m) => ws && ws.open && ws.send(JSON.stringify(m));
const note = (p, text, bad) => send(p.ws, { t: 'note', text, bad: !!bad });
function each(r, fn) { for (const p of r.players.values()) fn(p); }
function sysChat(r, text) { const m = { t: 'chat', pid: 0, name: '', text, time: Date.now() }; each(r, p => send(p.ws, m)); }
function bindG(r) { r.sim.G = r.G; }
const connected = r => [...r.players.values()].filter(p => p.ws && p.ws.open).length;

function publicRoom(r) {
  return {
    id: r.id, name: r.name, host: r.host, size: r.size, fog: r.fog, started: r.started, ver: VERSION, dedicated: DEDICATED,
    addr: DEDICATED ? [] : lanAddrs().map(a => a.ip + ':' + PORT), paused: r.paused, speed: r.speed, over: !!(r.G && r.G.over),
    year: r.G ? Math.floor(r.G.t / SIM0.YEAR) : 0,
    load: r.load ? { name: r.load.file, year: r.load.meta.year, size: r.load.meta.size } : null,
    saves: listSaves(r).slice(0, 12),
    players: [...r.players.values()].map(p => ({ pid: p.pid, name: p.name, seat: p.seat, ready: p.ready, conn: !!(p.ws && p.ws.open), ai: r.started && p.seat && r.G ? !r.G.humans.includes(seatOf(p)) : false }))
  };
}
function pushLobby(r) { const pr = publicRoom(r); each(r, p => send(p.ws, { t: 'lobby', room: pr })); }
function tableList() {
  return [...rooms.values()].filter(r => r.open && (connected(r) > 0 || !r.started)).map(r => ({ id: r.id, name: r.name, players: connected(r), seats: [...r.players.values()].filter(p => p.seat).length, taken: [...r.players.values()].filter(p => p.seat).map(p => p.seat),
    started: r.started, year: r.G ? Math.floor(r.G.t / SIM0.YEAR) : 0, size: r.size, full: r.players.size >= MAX_CLIENTS }));
}
function sendTables(ws) { send(ws, { t: 'tables', name: SERVER_NAME, ver: VERSION, max: MAX_TABLES, list: tableList() }); }

/* ---------- saves ---------- */
// A dedicated server keeps each table's saves apart (file names start with the table id) and lists only those.
const savePrefix = r => DEDICATED ? r.id + '-' : '';
let saveCache = null, saveCacheT = 0;
const saveQuota = new Map(); // address -> times of manual saves in the last day
function allSaves() {
  const now = Date.now();
  if (saveCache && now - saveCacheT < 10000) return saveCache;
  try {
    saveCache = fs.readdirSync(SAVE_DIR).filter(f => f.endsWith('.json')).map(f => {
      const st = fs.statSync(path.join(SAVE_DIR, f)); let meta = {};
      try { const fd = fs.openSync(path.join(SAVE_DIR, f), 'r'); const head = Buffer.alloc(2048); const n = fs.readSync(fd, head, 0, 2048, 0); fs.closeSync(fd);
        const m = /^\{"meta":(\{[^{}]*\})/.exec(head.subarray(0, n).toString()); if (m) meta = JSON.parse(m[1]); } catch (e) {}
      return { file: f, date: st.mtimeMs, year: meta.year, size: meta.size, players: meta.players };
    }).sort((a, b) => b.date - a.date);
  } catch (e) { saveCache = []; }
  saveCacheT = now; return saveCache;
}
function listSaves(r) { const pre = savePrefix(r); return allSaves().filter(s => s.file.startsWith(pre)); }
function pruneSaves(r) {
  try {
    const mine = listSaves(r).filter(s => s.file.startsWith(savePrefix(r) + 'table-'));
    for (const s of mine.slice(KEEP_TABLE_SAVES)) fs.unlinkSync(path.join(SAVE_DIR, s.file));
    const all = fs.readdirSync(SAVE_DIR).filter(f => f.endsWith('.json')).map(f => ({ f, t: fs.statSync(path.join(SAVE_DIR, f)).mtimeMs })).sort((a, b) => b.t - a.t);
    const manual = s => /(^|-)table-/.test(s.f);
    for (const s of all.filter(x => !manual(x)).slice(MAX_SAVES)) fs.unlinkSync(path.join(SAVE_DIR, s.f));
    for (const s of all.filter(manual).slice(MAX_KEPT_SAVES)) fs.unlinkSync(path.join(SAVE_DIR, s.f));
  } catch (e) {}
  saveCache = null;
}
function saveGame(r, name) {
  if (!r.G) return false;
  try {
    fs.mkdirSync(SAVE_DIR, { recursive: true });
    const G = r.G;
    const names = {}; each(r, p => { if (p.seat) names[p.seat] = p.name; });
    const data = { meta: { year: Math.floor(G.t / SIM0.YEAR), size: SIM0.SIZES[G.size].label, date: Date.now(), v: 2, mp: true, players: Object.entries(names).map(([k, n]) => n + ' (' + G.fac[SIM0.PK.indexOf(k)].name + ')').join(', ') },
      G: JSON.parse(JSON.stringify(G, (k, v) => (k && k[0] === '_') ? undefined : v)) };
    fs.writeFileSync(path.join(SAVE_DIR, savePrefix(r) + name + '.json'), JSON.stringify(data));
    pruneSaves(r);
    return true;
  } catch (e) { console.error('save failed', e.message); return false; }
}

/* ---------- starting and running a game ---------- */
function startGame(r) {
  const S = r.sim;
  const seated = [...r.players.values()].filter(p => p.seat);
  const keys = seated.map(p => p.seat);
  if (r.load) {
    S.G = r.load.G; const G = S.G; S.buildCfg(G.size || 'classic'); S.R = S.rngMake(G.seed + Math.floor(G.t));
    S.normalizeG(); G.humans = keys.map(k => S.PK.indexOf(k)); G.human = G.humans[0];
    if (G.fog) { G.mem = G.mem || {}; for (const h of G.humans) if (!G.mem[h]) G.mem[h] = G.sys.map(S.memOf); }
    G.over = false; G.cards = G.cards.filter(c => G.humans.includes(c.to));
    S.refresh(); S.economySec(); S.fogSec();
  } else {
    S.newGame((Date.now() % 100000) + 1, keys, r.size, { fog: r.fog }); S.refresh(); S.economySec(); S.fogSec();
  }
  r.G = S.G; r.G.speed = 1; r.speed = 1; r.paused = null; r.started = true; r.load = null; r.autoT = 0;
  for (const p of seated) S.log(p.name + ' commands ' + r.G.fac[seatOf(p)].name + '.', 'info', -1, [seatOf(p)]);
  const stat = staticOf(r.G);
  each(r, p => { p.ready = false; if (p.seat && p.ws) sendStart(r, p, stat); });
  pushLobby(r); snapAll(r, true);
}
function staticOf(G) { return { sys: G.sys.map(s => ({ x: s.x, y: s.y, name: s.name, adj: s.adj, reg: s.reg })), lanes: G.lanes }; }
function sendStart(r, p, stat) { send(p.ws, { t: 'start', me: seatOf(p), size: r.G.size, stat: stat || staticOf(r.G) }); p.snapN = 0; }
function viewFor(r, p) {
  bindG(r); const V = r.sim.viewOf(seatOf(p));
  for (const s of V.sys) { delete s.x; delete s.y; delete s.name; delete s.adj; delete s.reg; }
  delete V.lanes; return V;
}
function snapAll(r, force) {
  if (!r.started || !r.G) return;
  const cache = new Map();
  each(r, p => {
    if (!p.seat || !p.ws || !p.ws.open) return;
    if (p.ws.sock.writableLength > 2e6) return;
    const k = seatOf(p) + (p.z ? 'z' : 'j');
    let payload = cache.get(k);
    if (!payload) {
      const json = JSON.stringify({ t: 'snap', v: viewFor(r, p), paused: r.paused });
      payload = p.z ? zlib.deflateRawSync(json, { level: 4 }) : json; cache.set(k, payload);
    }
    p.ws.send(payload);
  });
}
function tickRoom(r, now) {
  if (r.started && r.G) {
    bindG(r); const G = r.G, S = r.sim;
    // players away for too long hand their faction to the AI until they come back
    each(r, p => {
      if (!p.seat) return; const s = seatOf(p); const away = !(p.ws && p.ws.open);
      if (away && now - (p.goneAt || now) > AWAY_MS && G.humans.includes(s)) { G.humans = G.humans.filter(h => h !== s); S.log(p.name + ' is away. The AI takes command of ' + G.fac[s].name + '.', 'info', -1, [s]); pushLobby(r); }
    });
    const anyone = [...r.players.values()].some(p => p.seat && p.ws && p.ws.open);
    if (!G.over && !r.paused && anyone) {
      G.speed = r.speed;
      const before = G.t;
      for (let k = 0; k < r.speed; k++) { S.step(0.1); if (G.over) break; }
      r.autoT += G.t - before; if (r.autoT >= 54) { r.autoT = 0; saveGame(r, 'autosave'); }
      if (G.over) { r.dirty = true; saveGame(r, 'last-finished'); pushLobby(r); }
    } else G.speed = 0;
    if (r.dirty || now - r.lastSnap >= SNAP_MS) { snapAll(r, r.dirty); r.lastSnap = now; r.dirty = false; }
  }
  // tidy up tables nobody is at any more
  if (r.open && r.players.size) {
    const gone = [...r.players.values()].filter(p => !(p.ws && p.ws.open));
    if (!r.started) for (const p of gone) if (now - (p.goneAt || now) > 30000) dropPlayer(r, p, ' left.');
    if (r.started && gone.length === r.players.size && gone.every(p => now - (p.goneAt || now) > 600000)) { for (const p of gone) r.players.delete(p.pid); resetRoom(r); }
  }
  if (DEDICATED && rooms.has(r.id) && !r.players.size && now - r.born > 10000) rooms.delete(r.id);
}
function tick() {
  const now = Date.now();
  for (const r of [...rooms.values()]) { try { tickRoom(r, now); } catch (e) { console.error('table ' + r.id + ' failed', e); } }
  for (const ws of conns) {
    if (!ws.player && now - ws.born > (ws.helloed ? PICK_MS : HELLO_MS)) { ws.kill(ws.helloed ? 'no table picked' : 'no hello'); continue; } // say hello, then pick a table, in time
    if (now - ws.last > 45000) ws.kill('silent 45 s'); else if (now - ws.last > 15000) ws.ctrl(9);
  }
}
setInterval(() => { try { tick(); } catch (e) { console.error('tick failed', e); } }, TICK);

/* ---------- messages from players ---------- */
function versionOk(ws, m) {
  if (typeof m.ver !== 'string' || m.ver.split('.').slice(0, 2).join('.') !== VERSION.split('.').slice(0, 2).join('.')) { send(ws, { t: 'reject', why: 'Version mismatch: the host runs ' + VERSION + ', you run ' + (typeof m.ver === 'string' ? m.ver.slice(0, 12) : '?') + '.' }); ws.close(); return false; }
  return true;
}
// Returns the player once they sit at a table, or null while they are still choosing one.
function onHello(ws, m) {
  if (!versionOk(ws, m)) return null;
  const token = typeof m.token === 'string' ? m.token.slice(0, 64) : '';
  if (token.length < 8) { send(ws, { t: 'reject', why: 'Your game sent an invalid player id. Reload the page and try again.' }); ws.close(); return null; }
  ws.helloed = true;
  let r;
  if (!DEDICATED) {
    r = MAIN;
    if (!r.open) {
      if (m.create && isLoop(ws.ip) && ws.local) { r.open = true; r.host = null; }
      else { send(ws, { t: 'reject', why: 'No game is being hosted at this address right now.' }); ws.close(); return null; }
    }
  } else {
    const want = typeof m.table === 'string' ? m.table : '';
    if (want === 'new') {
      if ([...rooms.values()].length >= MAX_TABLES) { note({ ws }, 'The server is full. Join a table or try again later.', true); sendTables(ws); return null; }
      if ([...rooms.values()].filter(x => x.ownerIp === ws.cip && connected(x) > 0).length >= MAX_TABLES_PER_IP) { note({ ws }, 'You already have two tables open. Join one of them, or leave one first.', true); sendTables(ws); return null; }
      r = makeRoom(cleanName(m.tname, cleanName(m.name) + '’s table'), true, ws.cip);
    } else if (want && findRoom(want)) r = findRoom(want);
    else { if (want) note({ ws }, 'No table with that code. It may have closed.', true); sendTables(ws); return null; }
  }
  const name = cleanName(m.name);
  let p = [...r.players.values()].find(x => x.token === token);
  if (!p && r.ban && (r.ban.has('t:' + token) || (!isLoop(ws.cip) && r.ban.has('a:' + ws.cip)))) {
    if (DEDICATED) { note({ ws }, 'The host removed you from that table.', true); sendTables(ws); } else { send(ws, { t: 'reject', why: 'The host removed you from this table.' }); ws.close(); }
    return null;
  }
  // The same player opened the game again (another tab or window): the older copy steps aside and says why, instead of both reconnecting forever.
  if (p) { if (p.ws && p.ws !== ws) { const old = p.ws; p.ws = null; send(old, { t: 'replaced' }); old.close(); } }
  else {
    if (r.players.size >= MAX_CLIENTS) { if (DEDICATED) { note({ ws }, 'That table is full.', true); sendTables(ws); } else { send(ws, { t: 'reject', why: 'This table is full.' }); ws.close(); } return null; }
    p = { pid: nextPid++, token, name, seat: null, ready: false, ws: null, chatT: [], pauseT: 0 };
    r.players.set(p.pid, p);
    if (!r.name) r.name = name + '’s table';
    sysChat(r, name + ' joined.');
  }
  p.ws = ws; p.name = name; p.z = !!m.z; p.goneAt = 0; p.room = r; p.cip = ws.cip;
  if (r.host == null || !r.players.has(r.host) || (!DEDICATED && m.create && isLoop(ws.ip) && ws.local)) r.host = p.pid;
  send(ws, { t: 'welcome', pid: p.pid, table: r.id });
  if (r.started && r.G && p.seat) {
    const s = seatOf(p); bindG(r);
    if (!r.G.humans.includes(s) && r.G.fac[s].alive) { r.G.humans.push(s); r.sim.log(p.name + ' returns to command ' + r.G.fac[s].name + '.', 'info', -1, [s]); }
    sendStart(r, p); r.dirty = true;
  }
  pushLobby(r);
  return p;
}
function cleanName(n, d) { n = String(n || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 20); return n || (d === undefined ? 'Commander' : d); }
function onMsg(r, p, m) {
  const host = p.pid === r.host; const G = r.G; const S = r.sim;
  switch (m.t) {
    case 'seat': {
      const k = m.k == null ? null : String(m.k);
      if (k !== null && !S.PK.includes(k)) return;
      if (r.started) {
        if (k === null) return note(p, 'Leave the game from the menu instead', true);
        if (p.seat) return note(p, 'You already command a faction', true);
        if ([...r.players.values()].some(o => o.seat === k)) return note(p, 'That faction is taken', true);
        bindG(r); const s = S.PK.indexOf(k); if (!G.fac[s].alive) return note(p, 'That faction has fallen', true);
        p.seat = k; G.humans.push(s); if (G.fog) { G.mem = G.mem || {}; if (!G.mem[s]) G.mem[s] = G.sys.map(S.memOf); S.fogSec(); }
        G.cards = G.cards.filter(c => c.to !== s);
        S.log(p.name + ' takes command of ' + G.fac[s].name + '.', 'info', -1, [s]); sendStart(r, p); pushLobby(r); r.dirty = true; return;
      }
      if (k && [...r.players.values()].some(o => o !== p && o.seat === k)) return note(p, 'That faction is taken', true);
      if (p.seat === k) return;
      p.seat = k; p.ready = false; pushLobby(r); return;
    }
    case 'ready': if (!r.started && p.ready !== !!m.v) { p.ready = !!m.v; pushLobby(r); } return;
    case 'opt': if (!host || r.started) return;
      if (typeof m.size === 'string' && hasOwn(S.SIZES, m.size)) r.size = m.size;
      if (typeof m.fog === 'boolean') r.fog = m.fog;
      if (typeof m.name === 'string') r.name = cleanName(m.name, r.name);
      if (m.load !== undefined) {
        if (!m.load) r.load = null;
        else {
          const f = path.basename(String(m.load));
          if (!f.startsWith(savePrefix(r)) || !f.endsWith('.json')) return note(p, 'Could not read that save', true);
          try { const d = JSON.parse(fs.readFileSync(path.join(SAVE_DIR, f), 'utf8')); if (!d || !d.G || !hasOwn(S.SIZES, d.G.size)) throw new Error('bad save'); r.load = { file: f, meta: d.meta || {}, G: d.G }; r.size = d.G.size; r.fog = !!d.G.fog; } catch (e) { note(p, 'Could not read that save', true); }
        }
      }
      each(r, o => { o.ready = false; }); pushLobby(r); return;
    case 'start': {
      if (!host || r.started) return;
      const why = startBlock(r); if (why) return note(p, why, true);
      if (Date.now() - r.flipT < START_GAP_MS) return note(p, 'Wait a moment before starting again', true);
      r.flipT = Date.now();
      try { startGame(r); } catch (e) { console.error(e); r.started = false; r.G = null; r.load = null; note(p, 'Could not start this game', true); pushLobby(r); }
      return;
    }
    case 'cmd': {
      if (!r.started || !G || !p.seat) return;
      bindG(r); const s = seatOf(p);
      if (!G.humans.includes(s)) G.humans.push(s);
      const rq = S.applyCmd(s, m.c && typeof m.c === 'object' ? m.c : {});
      send(p.ws, { t: 'res', rid: Number.isInteger(m.rid) ? m.rid : 0, r: { ok: !!rq.ok, why: rq.why || '', msg: rq.msg || '', snd: rq.snd || '', id: rq.id || 0 } });
      if (rq.ok) { S.refresh(); r.dirty = true; }
      return;
    }
    case 'speed': if (host && r.started && [1, 2, 3].includes(m.s) && r.speed !== m.s) { r.speed = m.s; r.dirty = true; pushLobby(r); } return;
    case 'pause': {
      if (!r.started || !p.seat || !G || G.over) return;
      const now = Date.now();
      if (m.v && !r.paused) {
        if (!host && now - p.pauseT < PAUSE_GAP_MS) return note(p, 'You paused a moment ago', true);
        p.pauseT = now; r.paused = p.name; sysChat(r, 'Paused by ' + p.name + '.');
      } else if (!m.v && r.paused) { r.paused = null; sysChat(r, p.name + ' resumed the game.'); }
      else return;
      r.dirty = true; pushLobby(r); return;
    }
    case 'chat': {
      const text = String(m.text || '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, 240); if (!text) return;
      const now = Date.now(); p.chatT = p.chatT.filter(t => now - t < 5000); if (p.chatT.length >= 5) return note(p, 'Slow down', true); p.chatT.push(now);
      const msg = { t: 'chat', pid: p.pid, name: p.name, seat: p.seat, text, time: now }; each(r, o => send(o.ws, msg)); return;
    }
    case 'save': {
      if (!host || !G) return;
      const now = Date.now(); if (now - r.saveT < SAVE_GAP_MS) return note(p, 'Saved a moment ago', true);
      const q = (saveQuota.get(p.ws.cip) || []).filter(t => now - t < 86400000); if (DEDICATED && q.length >= SAVES_PER_IP_DAY) return note(p, 'Save limit reached for today', true); q.push(now); saveQuota.set(p.ws.cip, q); r.saveT = now;
      const ok = saveGame(r, 'table-' + new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')); note(p, ok ? 'Game saved on the host' : 'Could not save', !ok); pushLobby(r); return;
    }
    case 'end': if (!host || !G || G.over) return; bindG(r); S.endGame(); r.dirty = true; sysChat(r, p.name + ' ended the game.'); pushLobby(r); return;
    case 'lobby': if (!host || !r.started) return; if (G && !G.over && !m.force) return; r.started = false; r.G = null; r.paused = null; each(r, o => { o.ready = false; if (o.seat && !o.ws) r.players.delete(o.pid); }); pushLobby(r); return;
    case 'kick': { if (!host) return; const o = r.players.get(+m.pid); if (!o || o === p) return; r.ban = r.ban || new Set(); r.ban.add('t:' + o.token); if (o.cip && !isLoop(o.cip)) r.ban.add('a:' + o.cip); send(o.ws, { t: 'reject', why: 'The host removed you from the table.' }); dropPlayer(r, o, ' was removed by the host.'); return; }
    case 'host': { if (!host) return; const o = r.players.get(+m.pid); if (o && o.ws && o !== p) { r.host = o.pid; sysChat(r, o.name + ' is now the host.'); pushLobby(r); } return; }
    case 'leave': dropPlayer(r, p, ' left.'); return;
  }
}
function startBlock(r) {
  const ps = [...r.players.values()];
  const seated = ps.filter(p => p.seat);
  if (!seated.length) return 'Take a faction first';
  const loose = ps.filter(p => !p.seat && p.ws && p.ws.open); if (loose.length) return 'Waiting for ' + loose[0].name + ' to pick a faction';
  const nr = seated.filter(p => p.pid !== r.host && !p.ready && p.ws && p.ws.open); if (nr.length) return 'Waiting for ' + nr[0].name + ' to be ready';
  return '';
}
function dropPlayer(r, p, why) {
  r.players.delete(p.pid);
  if (p.ws) { const w = p.ws; p.ws = null; w.player = null; setTimeout(() => { if (DEDICATED && w.open) { w.helloed = true; w.born = Date.now(); sendTables(w); } else w.close(); }, 100); }
  if (r.started && r.G && p.seat) { bindG(r); const s = seatOf(p); if (r.G.humans.includes(s)) { r.G.humans = r.G.humans.filter(h => h !== s); r.sim.log(p.name + ' left. The AI takes command of ' + r.G.fac[s].name + '.', 'info', -1, [s]); } r.dirty = true; }
  sysChat(r, p.name + why);
  if (r.host === p.pid) { const next = [...r.players.values()].find(o => o.ws && o.seat) || [...r.players.values()].find(o => o.ws); r.host = next ? next.pid : null; if (next) sysChat(r, next.name + ' is now the host.'); }
  if (!r.players.size) resetRoom(r);
  pushLobby(r);
}
function resetRoom(r) {
  if (r.started && r.G && !r.G.over) saveGame(r, 'autosave');
  r.started = false; r.G = null; r.paused = null; r.load = null; r.host = null; r.size = 'large'; r.fog = true; r.ban = null;
  if (DEDICATED) rooms.delete(r.id); else { r.open = false; r.name = SERVER_NAME; }
}

/* ---------- leaderboard: fastest red medals, one list per galaxy size (dedicated server only) ---------- */
const LB_FILE = () => path.join(SAVE_DIR, 'leaderboard.json'), LB_KEEP = 100, LB_PER_IP_DAY = 10;
const LB_SIZES = ['classic', 'large', 'vast'], LB_FACS = ['sol', 'kor', 'dex', 'rav'];
let LB = null; const lbHits = new Map();
function lbLoad() { if (LB) return LB; try { LB = JSON.parse(fs.readFileSync(LB_FILE(), 'utf8')); } catch (e) { LB = {}; } for (const k of LB_SIZES) if (!Array.isArray(LB[k])) LB[k] = []; return LB; }
function lbSave() { try { fs.mkdirSync(SAVE_DIR, { recursive: true }); const tmp = LB_FILE() + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(LB)); fs.renameSync(tmp, LB_FILE()); } catch (e) { console.error('leaderboard save failed', e.message); } }
function leaderboard(req, res, sec) {
  const hd = Object.assign({ 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST', 'Access-Control-Allow-Headers': 'Content-Type' }, sec);
  const out = (code, o) => { res.writeHead(code, hd); res.end(JSON.stringify(o)); };
  if (req.method === 'OPTIONS') { res.writeHead(204, hd); res.end(); return; }
  const L = lbLoad();
  if (req.method === 'GET') { const z = new URL(req.url, 'http://x').searchParams.get('size'); const pub = l => l.slice(0, 50).map(({ gid, ...e }) => e); out(200, LB_SIZES.includes(z) ? { size: z, list: pub(L[z]) } : { sizes: Object.fromEntries(LB_SIZES.map(k => [k, pub(L[k])])) }); return; }
  if (req.method !== 'POST') { out(405, { ok: false }); return; }
  let body = ''; req.on('data', d => { body += d; if (body.length > 2000) req.destroy(); });
  req.on('end', () => {
    let d; try { d = JSON.parse(body); } catch (e) { out(400, { ok: false, why: 'Bad request' }); return; }
    const ip = clientIp(req), day = new Date().toISOString().slice(0, 10), hk = ip + ':' + day, n = lbHits.get(hk) || 0;
    if (n >= LB_PER_IP_DAY) { out(429, { ok: false, why: 'Too many results today. Try again tomorrow.' }); return; }
    const name = String(d.name || '').replace(/[\u0000-\u001f<>&"'`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 20);
    const years = Math.round(+d.years * 10) / 10;
    if (!name || !LB_SIZES.includes(d.size) || !LB_FACS.includes(d.fac) || !(years > 0 && years < 10000)) { out(400, { ok: false, why: 'Not a valid result' }); return; }
    const gid = String(d.gid || '').slice(0, 40);
    const list = L[d.size];
    if (gid && list.some(e => e.gid === gid)) { out(200, { ok: false, why: 'This game is already on the leaderboard' }); return; }
    lbHits.set(hk, n + 1); if (lbHits.size > 5000) lbHits.clear();
    const e = { name, years, fac: d.fac, mode: d.mode === 'online' ? 'online' : 'solo', date: day, gid };
    list.push(e); list.sort((a, b) => a.years - b.years || (a.date < b.date ? -1 : 1));
    const rank = list.indexOf(e) + 1; L[d.size] = list.slice(0, LB_KEEP); lbSave();
    out(200, { ok: true, rank: rank <= LB_KEEP ? rank : 0 });
  });
}

/* ---------- HTTP ---------- */
const lan = new Map();
const server = http.createServer((req, res) => {
  const u = req.url.split('?')[0];
  const sec = { 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' };
  if (u === '/' || u === '/index.html') { res.writeHead(200, Object.assign({ 'Content-Type': 'text/html; charset=utf-8' }, sec)); res.end(HTML); return; }
  if (u === '/api/info') {
    const info = DEDICATED ? { app: false, dedicated: true, version: VERSION, name: SERVER_NAME, tables: tableList().length, players: [...rooms.values()].reduce((a, r) => a + connected(r), 0) }
      : { app: true, dedicated: false, version: VERSION, port: PORT, open: MAIN.open, started: MAIN.started, name: MAIN.name, players: MAIN.players.size, addr: lanAddrs().map(a => a.ip + ':' + PORT) };
    res.writeHead(200, Object.assign({ 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }, sec)); res.end(JSON.stringify(info)); return;
  }
  if (u === '/api/lan') { const now = Date.now(); for (const [k, v] of lan) if (now - v.seen > 7000) lan.delete(k); res.writeHead(200, Object.assign({ 'Content-Type': 'application/json' }, sec)); res.end(JSON.stringify([...lan.values()])); return; }
  if (u === '/api/lb' && DEDICATED) { leaderboard(req, res, sec); return; }
  if (u === '/health') { res.writeHead(200); res.end('ok'); return; }
  if (u === '/favicon.ico' || u === '/icon.svg') { res.writeHead(200, { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'public, max-age=86400' }); res.end(ICON_SVG); return; }
  res.writeHead(404); res.end();
});
server.headersTimeout = 10000; server.requestTimeout = 15000;
server.on('upgrade', (req, sock) => {
  if (req.url.split('?')[0] !== '/ws') { sock.destroy(); return; }
  const cip = clientIp(req);
  let mine = 0; for (const c of conns) if (c.cip === cip) mine++;
  if (conns.size >= MAX_CONNS || mine >= MAX_PER_IP) { dropLog(mine >= MAX_PER_IP ? 'too many connections from one address' : 'server full', cip); sock.destroy(); return; }
  wsAccept(req, sock, ws => {
    conns.add(ws);
    ws.onmsg = txt => {
      if (!ws.spend()) return;
      let m; try { m = JSON.parse(txt); } catch (e) { return; }
      if (!m || typeof m !== 'object' || Array.isArray(m)) return;
      try {
        const p = ws.player;
        if (!p) { if (m.t === 'hello') ws.player = onHello(ws, m); else if (m.t === 'tables' && DEDICATED && ws.helloed) { ws.born = Date.now(); sendTables(ws); } return; }
        if (p.ws !== ws || !p.room) return;
        onMsg(p.room, p, m);
      } catch (e) { console.error('message failed', m && typeof m.t === 'string' ? m.t.slice(0, 20) : '?', e && e.message); }
    };
    ws.onclose = () => {
      conns.delete(ws); const p = ws.player; if (!p || p.ws !== ws) return;
      const r = p.room; p.ws = null; p.goneAt = Date.now();
      if (r && r.players.has(p.pid)) { if (!r.started && !p.seat) { /* kept 30 s, so a reload finds the table again */ pushLobby(r); return; } sysChat(r, p.name + ' lost connection.'); pushLobby(r); }
    };
  });
});

/* ---------- LAN discovery (desktop hosts only) ---------- */
let udp = null;
function startLan() {
  try {
    udp = dgram.createSocket({ type: 'udp4', reuseAddr: true });
    udp.on('error', () => { try { udp.close(); } catch (e) {} udp = null; });
    udp.on('message', (buf, rinfo) => {
      if (buf.length > 1024) return;
      let m; try { m = JSON.parse(buf.toString()); } catch (e) { return; }
      if (!m || m.gc !== 1 || m.id === MAIN.id) return;
      const port = +m.port; if (!Number.isInteger(port) || port < 1 || port > 65535) return;
      const key = rinfo.address + ':' + port;
      if (!lan.has(key) && lan.size >= 64) return;
      lan.set(key, { addr: key, name: String(m.name || '').slice(0, 40), players: Math.max(0, Math.min(99, +m.players || 0)), started: !!m.started, ver: String(m.ver || '').slice(0, 12), seen: Date.now(), dedicated: !!m.dedicated });
    });
    udp.bind(LAN_PORT, () => { try { udp.setBroadcast(true); } catch (e) {} });
    setInterval(() => {
      if (!udp || !MAIN.open) return;
      const msg = Buffer.from(JSON.stringify({ gc: 1, id: MAIN.id, name: MAIN.name, port: PORT, players: connected(MAIN), started: MAIN.started, ver: VERSION, dedicated: false }));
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
  const bind = String(opt('bind', '0.0.0.0'));
  server.listen(PORT, bind, () => {
    const lines = lanAddrs().map(a => '    http://' + a.ip + ':' + PORT + '/');
    console.log('\n  GALACTIC CRISIS ' + VERSION + (DEDICATED ? '  ·  dedicated server, up to ' + MAX_TABLES + ' tables' : '') + '\n');
    console.log('  Play on this computer:   http://localhost:' + PORT + '/');
    if (lines.length && bind === '0.0.0.0') console.log('  Others on your network:\n' + lines.join('\n'));
    console.log('  Saves:                   ' + SAVE_DIR);
    console.log('\n  Keep this window open while you play. Close it (or press Ctrl+C) to quit.\n');
    if (!DEDICATED) startLan();
    if (!NO_OPEN) openBrowser('http://localhost:' + PORT + '/');
  });
}
function saveAll() { for (const r of rooms.values()) if (r.started && r.G && !r.G.over) saveGame(r, 'autosave'); }
process.on('SIGINT', () => { saveAll(); process.exit(0); });
process.on('SIGTERM', () => { saveAll(); process.exit(0); });
listen(8);
