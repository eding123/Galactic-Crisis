// Headless simulation test: full AI games on every galaxy size, plus fog-of-war view checks.
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const ctx = vm.createContext({ console });
vm.runInContext(readFileSync(join(root, 'src', 'sim.js'), 'utf8') + ';globalThis.S={newGame,step,refresh,economySec,viewOf,applyCmd,evalTiers,get G(){return G}}', ctx);
const S = ctx.S;
for (const [size, humans] of [['classic', ['kor']], ['large', ['sol', 'dex']], ['vast', ['rav', 'kor', 'dex', 'sol']]]) {
  const t0 = Date.now();
  S.newGame(1000 + humans.length, humans, size, { fog: true }); S.refresh(); S.economySec();
  for (let k = 0; k < 9000 && !S.G.over; k++) S.step(0.1);
  const G = S.G;
  for (const h of G.humans) {
    const V = S.viewOf(h);
    assert.equal(V.human, h);
    const leaks = V.fleets.filter(f => f.own !== h && V.fac[f.own].overlord !== h && !(f.mv ? (V.vis[f.mv.from] || V.vis[f.mv.to]) : V.vis[f.at])).length;
    assert.equal(leaks, 0, 'hidden fleets in view');
    assert.ok(V.cards.every(c => c.to === h), 'only own decisions');
  }
  const full = S.viewOf(-1); assert.equal(full.fleets.length, G.fleets.length, 'spectator sees everything');
  console.log(`ok   ${size.padEnd(7)} ${humans.length} human seat(s): ${Math.round(G.t)} s simulated in ${Date.now() - t0} ms, ${G.sys.length} systems, over=${!!G.over}`);
}
console.log('ALL SIMULATION TESTS PASSED');
