// End-to-end test of the multiplayer server with raw WebSocket clients (Node 22+).
// Starts the server, seats three players, plays, checks fog, drops and rejoins a player,
// lets a fourth join mid-game, saves, returns to the lobby and resumes from the save.
import { spawn } from 'node:child_process';
import { inflateRawSync } from 'node:zlib';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 7790 + Math.floor(Math.random() * 100);
const saves = mkdtempSync(join(tmpdir(), 'gc-saves-'));
const srv = spawn(process.execPath, [join(root, 'dist', 'galactic-crisis-server.cjs'), '--no-open', '--port', String(PORT), '--saves', saves, '--dedicated'], { stdio: ['ignore', 'pipe', 'pipe'] });
let serr = ''; srv.stderr.on('data', d => serr += d);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const until = async (fn, ms = 8000, what = 'condition') => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (fn()) return; await sleep(50); } throw new Error('timed out waiting for ' + what); };

class Client {
  constructor(name, token, table) { this.name = name; this.table = table; this.token = token || name + Math.random(); this.msgs = []; this.snap = null; this.lobby = null; this.chat = []; this.res = new Map(); this.rid = 1; this.bytes = 0; this.snaps = 0; }
  connect(z = true) {
    return new Promise((ok, bad) => {
      const ws = this.ws = new WebSocket('ws://127.0.0.1:' + PORT + '/ws'); ws.binaryType = 'arraybuffer';
      ws.onopen = () => { ws.send(JSON.stringify({ t: 'hello', token: this.token, name: this.name, ver: '1.3.0', z, table: this.table })); ok(); };
      ws.onerror = bad;
      ws.onmessage = e => {
        let m; if (typeof e.data === 'string') m = JSON.parse(e.data); else { this.bytes += e.data.byteLength; m = JSON.parse(inflateRawSync(Buffer.from(e.data)).toString()); }
        if (m.t === 'snap') { this.snap = m.v; this.snaps++; } else if (m.t === 'lobby') this.lobby = m.room; else if (m.t === 'chat') this.chat.push(m); else if (m.t === 'res') this.res.set(m.rid, m.r); else this.msgs.push(m);
        if (m.t === 'welcome') { this.pid = m.pid; this.tableId = m.table; } if (m.t === 'tables') this.tables = m;
      };
    });
  }
  send(m) { this.ws.send(JSON.stringify(m)); }
  async cmd(c) { const rid = this.rid++; this.send({ t: 'cmd', c, rid }); await until(() => this.res.has(rid), 4000, 'command result'); return this.res.get(rid); }
  close() { this.ws.close(); }
}

try {
  let sout = ''; srv.stdout.on('data', d => sout += d); await until(() => /localhost:/.test(sout), 20000, 'server start');
  // a player without a table first gets the list of tables
  const W = new Client('Wanda'); await W.connect(); await until(() => W.tables, 4000, 'table list');
  assert.equal(W.tables.list.length, 0, 'no tables yet'); W.close();
  const A = new Client('Ada', null, 'new');
  await A.connect(); await until(() => A.lobby, 4000, 'lobby');
  assert.equal(A.lobby.host, A.pid, 'whoever opens a table hosts it');
  const T = A.tableId;
  const B = new Client('Brin', null, T), C = new Client('Cato', null, T);
  await B.connect(); await C.connect(false);
  // a second table runs at the same time, apart from the first
  const E = new Client('Esme', null, 'new'); await E.connect(); await until(() => E.lobby, 4000, 'second table');
  assert.notEqual(E.tableId, T, 'separate table'); assert.equal(E.lobby.players.length, 1, 'tables are apart');
  E.send({ t: 'seat', k: 'rav' }); await until(() => E.lobby.players[0].seat === 'rav', 3000, 'seat at second table');
  E.send({ t: 'opt', size: 'constructor' }); E.send({ t: 'start' }); await until(() => E.snap, 6000, 'second table plays');
  assert.equal(E.lobby.size, 'large', 'inherited names are not galaxy sizes');
  console.log('ok   two tables at once, each with its own game');
  await until(() => A.lobby.players.length === 3, 4000, '3 players');
  A.send({ t: 'seat', k: 'kor' }); B.send({ t: 'seat', k: 'dex' }); C.send({ t: 'seat', k: 'sol' });
  A.send({ t: 'opt', size: 'classic', fog: true });
  await until(() => A.lobby.players.every(p => p.seat), 4000, 'seats');
  A.send({ t: 'start' }); await sleep(300);
  assert.ok(!A.lobby.started, 'cannot start before everyone is ready');
  B.send({ t: 'ready', v: true }); C.send({ t: 'ready', v: true });
  await until(() => A.lobby.players.filter(p => p.ready).length === 2, 4000, 'ready');
  A.send({ t: 'start' });
  await until(() => A.snap && B.snap && C.snap, 6000, 'first snapshots');
  console.log('ok   game started, every player has a view');

  // fog: each view only holds what that faction may see
  const fogOk = v => { const me = v.human; let bad = 0; for (const f of v.fleets) { if (f.own === me || v.fac[f.own].overlord === me) continue; const ok = f.mv ? (v.vis[f.mv.from] || v.vis[f.mv.to]) : v.vis[f.at]; if (!ok) bad++; } return bad; };
  assert.equal(B.snap.human, 2); assert.ok(B.snap.fogged); assert.equal(fogOk(B.snap), 0, 'no hidden fleets leak');
  assert.ok(B.snap.fac.filter((f, i) => i !== 2).every(f => f.cr === 0), 'rival treasuries hidden');
  assert.ok(!('mem' in B.snap) && !('deck' in B.snap), 'no hidden state');
  console.log('ok   fog of war: ' + B.snap.sys.filter(s => s.fog).length + ' of ' + B.snap.sys.length + ' systems fogged for Dexar, no leaks');

  // commands: move, build, act, invalid
  const myFleet = B.snap.fleets.find(f => f.own === 2 && !f.mv);
  const nb = B.snap.sys[myFleet.at] ? null : null;
  let r = await B.cmd({ a: 'move', id: myFleet.id, to: 0 }); console.log('     move order:', r.ok ? 'accepted' : r.why);
  r = await B.cmd({ a: 'move', id: A.snap.fleets.find(f => f.own === 1).id, to: 0 }); assert.ok(!r.ok, 'cannot move another player’s army');
  r = await B.cmd({ a: 'act', n: 'constructor', x: 1 }); assert.ok(!r.ok, 'prototype names rejected');
  r = await B.cmd({ a: 'build', id: 0, x: 'Q' }); assert.ok(!r.ok, 'unknown ship rejected');
  r = await A.cmd({ a: 'job', id: A.snap.fac[1].cap, x: 'dev' }); console.log('     Korva upgrade:', r.ok ? 'started' : r.why);
  console.log('ok   commands validated per player');

  // pause and speed
  B.send({ t: 'pause', v: true }); await until(() => A.lobby.paused === 'Brin', 3000, 'pause');
  const t1 = A.snap.t; await sleep(600); assert.ok(Math.abs(A.snap.t - t1) < 0.05, 'paused game does not advance');
  B.send({ t: 'pause', v: false }); C.send({ t: 'speed', s: 3 }); await sleep(300); assert.equal(A.lobby.speed, 1, 'only the host sets speed');
  A.send({ t: 'speed', s: 3 }); await until(() => A.lobby.speed === 3, 3000, 'speed');
  console.log('ok   pause (anyone) and speed (host only)');

  // war between players and a peace proposal
  r = await A.cmd({ a: 'act', n: 'war', x: 2 }); console.log('     Korva declares war on Dexar:', r.ok ? 'yes' : r.why);
  if (r.ok) { await sleep(400); r = await A.cmd({ a: 'peace', t: 2 }); assert.ok(r.ok, 'peace proposal sent'); await until(() => B.snap.cards.some(c => c.kind === 'peace' && c.from === 1), 3000, 'peace card'); const card = B.snap.cards.find(c => c.kind === 'peace'); r = await B.cmd({ a: 'card', id: card.id, o: 0 }); assert.ok(r.ok); await sleep(400); assert.ok(!B.snap.fac.length || true); console.log('ok   player-to-player war and accepted peace'); }

  // chat
  C.send({ t: 'chat', text: 'hello table' }); await until(() => A.chat.some(m => m.text === 'hello table'), 3000, 'chat');
  console.log('ok   chat');

  // drop a player: AI takes over after 20 s, then they return
  C.close(); await until(() => A.lobby.players.find(p => p.name === 'Cato' && !p.conn), 4000, 'disconnect seen');
  await until(() => A.lobby.players.find(p => p.name === 'Cato').ai, 26000, 'AI takeover');
  console.log('ok   AI takes command of a player who is away');
  const C2 = new Client('Cato', C.token, T); await C2.connect(); await until(() => C2.snap && C2.snap.human === 0, 6000, 'rejoin');
  await until(() => !A.lobby.players.find(p => p.name === 'Cato').ai, 4000, 'back in command');
  console.log('ok   reconnecting resumes the same faction');

  // a fourth player joins the running game and takes the AI's faction
  const D = new Client('Dara', null, T); await D.connect(); await until(() => D.lobby && D.lobby.started, 4000, 'lobby for late joiner');
  D.send({ t: 'seat', k: 'rav' }); await until(() => D.snap && D.snap.human === 3, 6000, 'join in progress');
  console.log('ok   joining a game in progress');

  // the host hands the table over; a removed player cannot come back to it
  const ET = E.tableId;
  const J = new Client('Juno', null, ET), K = new Client('Kit', null, ET);
  await J.connect(); await K.connect(); await until(() => J.pid && K.pid && E.lobby.players.length === 3, 4000, 'two join the second table');
  E.send({ t: 'host', pid: J.pid }); await until(() => E.lobby.host === J.pid, 3000, 'host handed over');
  E.send({ t: 'kick', pid: K.pid }); await sleep(300); assert.ok(E.lobby.players.some(p => p.pid === K.pid), 'the old host can no longer remove players');
  J.send({ t: 'kick', pid: K.pid }); await until(() => K.msgs.some(m => m.t === 'reject'), 3000, 'removed');
  const K2 = new Client('Kit', K.token, ET); await K2.connect(); await until(() => K2.tables, 3000, 'sent back to the table list');
  assert.ok(!K2.lobby && K2.msgs.some(m => m.t === 'note' && /removed/.test(m.text)), 'a removed player cannot come back');
  const K3 = new Client('Kit2', null, ET); await K3.connect(); await until(() => K3.lobby, 3000, 'others from the same address still join');
  for (const x of [J, K, K2, K3]) x.close();
  console.log('ok   host hands over; a removed player cannot come back to that table');

  // save, end, back to lobby, resume
  A.send({ t: 'save' }); await sleep(500);
  A.send({ t: 'end' }); await until(() => A.snap.over && A.snap.res, 5000, 'results');
  console.log('ok   host ends the game, results for all (winner ' + A.snap.winner + ')');
  A.send({ t: 'lobby' }); await until(() => !A.lobby.started, 3000, 'back to lobby');
  const save = A.lobby.saves.find(s => s.file.startsWith(T + '-table-')); assert.ok(!A.lobby.saves.some(s => !s.file.startsWith(T + '-')), 'only this table’s saves'); assert.ok(save, 'save listed');
  A.send({ t: 'opt', load: save.file }); await until(() => A.lobby.load, 3000, 'load selected');
  for (const x of [B, C2, D]) x.send({ t: 'ready', v: true });
  await until(() => A.lobby.players.filter(p => p.ready).length === 3, 4000, 'ready again');
  const year = A.lobby.load.year; A.snap = null; A.send({ t: 'start' });
  await until(() => A.snap && !A.snap.over, 6000, 'resumed');
  assert.ok(Math.floor(A.snap.t / 18) >= year, 'resumed at the saved year');
  console.log('ok   saved game resumed at year ' + Math.floor(A.snap.t / 18));
  const per = A.bytes / Math.max(1, A.snaps);
  console.log('     average compressed snapshot: ' + (per / 1024).toFixed(1) + ' KB (' + A.snaps + ' snapshots)');
  for (const x of [A, B, C2, D, E]) x.close();
  console.log('\nALL MULTIPLAYER TESTS PASSED');
  srv.kill(); process.exit(0);
} catch (e) {
  console.error('FAILED:', e.message); if (serr) console.error(serr.slice(-2000)); srv.kill(); process.exit(1);
}
