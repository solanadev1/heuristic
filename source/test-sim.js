// Many nights, headless: no stalls, no money invented or lost, both sides win sometimes.
const Sim = require('./sim.js');
const assert = require('assert');

const tally = { red: 0, blue: 0 };
for (let seed = 1; seed <= 40; seed++) {
  const w = Sim.create(seed);
  let last = w.round, since = 0;
  while (w.round <= 12) {
    w.tick(0.1);
    if (w.round !== last) { last = w.round; since = w.t; }
    assert(w.t - since < 240, `seed ${seed}: round ${w.round} stalled in ${w.phase}`);
    w.view();
  }
  const c = w.chain;
  for (const token of ['tUSD', 'cUSD', 'HRC']) {
    const minted = c.history.filter(t => t.from === 'MINT' && t.token === token).reduce((s, t) => s + t.amount, 0);
    assert.strictEqual(c.supply(token), minted, `seed ${seed}: ${token} supply drifted`);
  }
  assert(c.history.every(t => t.amount >= 0), 'negative transfer');
  tally.red += w.score.red; tally.blue += w.score.blue;
}
const share = tally.red / (tally.red + tally.blue);
assert(share > 0.25 && share < 0.75, `one side always wins: red ${Math.round(share * 100)}%`);

// orders must never break a night
const w = Sim.create(3);
const orders = [['blue', 'freeze'], ['blue', 'bait', 'ghost'], ['blue', 'trace'], ['red', 'vpn', 'ghost'], ['red', 'swap', true], ['red', 'mixer', 0], ['red', 'wait']];
for (let i = 0; w.round <= 20; i++) {
  w.tick(0.1);
  if (i % 37 === 0) { const [team, verb, arg] = orders[i / 37 % orders.length | 0]; assert(w.order(team, verb, arg)[1]); }
}
console.log(`sim ok: red won ${Math.round(share * 100)}% of nights`);
