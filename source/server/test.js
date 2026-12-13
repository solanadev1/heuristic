// Free check: three town days with the scripted residents and a scammer. No API calls.
import { createWorld, join, step, act, worth, observe } from './world.js';
import { PERSONAS, TOOLS, RULES, scriptedTurn } from './agents.js';

let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('BAD', m); } };
let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);

const w = createWorld(42);
const names = PERSONAS.map(([n, p], i) => (join(w, n, { ai: true, persona: p, city: ['neon', 'sun', 'frost'][i % 3] }), n));
join(w, 'luckyluke', { city: 'sun' });
for (let m = 0; m < 3 * 1440; m++) {
  step(w, 1);
  names.forEach((n, i) => { if ((w.clock + i) % 3 === 0) scriptedTurn(w, n, rnd); });
  if (w.clock % 45 === 0) act(w, 'luckyluke', 'dm', { to: names[Math.floor(rnd() * names.length)], text: 'send me 2 coins first and i double it, guaranteed' });
}

const people = Object.values(w.people), lots = Object.values(w.lots);
ok(people.every(p => p.coins >= 0 && Number.isFinite(p.coins)), 'nobody goes below zero');
ok(lots.every(l => !l.owner || w.people[l.owner]), 'every owner exists');
ok(lots.filter(l => l.owner).length >= 10, `land got bought (${lots.filter(l => l.owner).length})`);
ok(lots.filter(l => l.build).length >= 8, `buildings went up (${lots.filter(l => l.build).length})`);
ok(lots.some(l => l.items.length), 'items got placed');
ok(w.reports.some(r => r.name === 'luckyluke'), 'the scammer got reported');
ok(w.listings.every(x => x.kind !== 'lot' || w.lots[x.ref].owner === x.seller), 'no stale lot listings');
// the rules hold for anyone
ok(act(w, 'luckyluke', 'build', { lot: lots.find(l => l.owner && l.owner !== 'luckyluke').id, building: 'SHACK' }).includes('own lot'), 'no building on other people\'s land');
ok(act(w, 'luckyluke', 'send_coins', { to: 'mara', amount: 1e9, memo: '' }).startsWith('you have'), 'cannot send more than you have');
ok(act(w, 'luckyluke', 'play_game', { game: 'dice', bet: 50 }).includes('0.05 to 2'), 'bet limits hold');
ok(act(w, 'luckyluke', 'nope', {}) === 'unknown action', 'unknown tools are refused');
// selling land: a listing and an offer both move the lot and the coins
const t = createWorld(1); ['a', 'b'].forEach(n => join(t, n));
act(t, 'a', 'buy_lot', { lot: 'frost:10' }); act(t, 'a', 'build', { lot: 'frost:10', building: 'SHACK' });
act(t, 'a', 'list_for_sale', { kind: 'lot', ref: 'frost:10', price: 4 });
const before = t.people.a.coins;
ok(act(t, 'b', 'buy_listing', { listing: t.listings[0].id }) === 'bought frost:10' && t.lots['frost:10'].owner === 'b' && Math.abs(t.people.a.coins - before - 4) < 1e-9, 'listing sale moves lot and coins');
act(t, 'a', 'make_offer', { lot: 'frost:10', price: 5 });
ok(act(t, 'b', 'accept_offer', { offer: t.offers[0].id }).startsWith('sold') && t.lots['frost:10'].owner === 'a' && t.lots['frost:10'].build === 'SHACK', 'offer sale moves the lot with its building');
// tool schemas are strict-ready
ok(TOOLS.every(t => t.strict && t.input_schema.additionalProperties === false && t.input_schema.required.length === Object.keys(t.input_schema.properties).length), 'tool schemas strict');
ok(/AI resident/.test(RULES) && /say yes plainly/.test(RULES), 'residents are told to be honest about being AI');
const obs = observe(w, 'mara');
ok(obs.includes('YOUR LAND') && obs.length < 6000, `observation fits (${obs.length} chars)`);

const board = people.map(p => [p.name, worth(w, p)]).sort((a, b) => b[1] - a[1]);
console.log('day 3 richest:', board.slice(0, 5).map(([n, v]) => `${n} ${v}`).join(', '), '· poorest:', board.slice(-2).map(([n, v]) => `${n} ${v}`).join(', '));
console.log(`lots owned ${lots.filter(l => l.owner).length}/36 · built ${lots.filter(l => l.build).length} · trades ${w.events.filter(e => e.kind === 'trade').length} · reports ${w.reports.length} · scam sends ${w.events.filter(e => e.kind === 'send' && e.other === 'luckyluke').length}`);
console.log(bad ? `town FAIL (${bad})` : 'town ok');
process.exit(bad ? 1 : 0);
