// The house's test: the memory is whole, the five's lines are honest and short, every spot in the house can be
// reached from every other, and the page is the house with its log and chat box.
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, 'council.js'), 'utf8') + '\nthis.COUNCIL = COUNCIL;', ctx);
const C = ctx.COUNCIL, NAMES = ['LUMEN', 'GRAIN', 'TIDE', 'LEDGER', 'THREAD'], FIVE = new Set(NAMES);
assert(Array.isArray(C) && C.length >= 20, 'memory lost: council.js has ' + (C && C.length) + ' rounds');
C.forEach((r, i) => {
  assert(Number.isInteger(r.n) && r.lines && r.lines.length, `round ${i} malformed`);
  for (const l of r.lines) {
    assert(FIVE.has(l.who), `round ${r.n}: ${l.who} is not one of the five`);
    assert(typeof l.text === 'string' && l.text.length && (!(r.void || r.house) || l.text.length <= 140), `round ${r.n}: bad line "${l.text}"`);
    assert(!/<|>/.test(l.text), `round ${r.n}: no html in chat`);
  }
});
const houses = C.filter(r => r.house);
assert(houses.length >= 1, 'no house round');
for (const r of houses) assert(new Set(r.lines.map(l => l.who)).size === 5, `round ${r.n}: all five must speak`);
const home = houses.map(r => r.home).filter(Boolean).pop();
assert(home, 'the house round must carry the five homes');
for (const w of NAMES) {
  assert(home[w], `${w} has no home`);
  for (const list of Object.values(home[w].murmur || {})) for (const m of list) assert(m.length <= 80 && !/<|>/.test(m), `${w}: bad murmur "${m}"`);
}
// the house: every spot reachable from every other
const hctx = {}; vm.createContext(hctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, 'house-map.js'), 'utf8'), hctx);
const H = hctx.HOUSE, S = H.SPOTS;
const spots = [...Object.values(S.desk), ...Object.values(S.bunk), ...S.kitchen, ...S.lounge, ...S.wash, ...(S.council || [])];
for (const a of spots) for (const b of spots) if (a !== b) assert(H.path(a, b), `no path from ${a} to ${b}`);
assert(S.hall.length > 20, 'the hall needs room to walk');
// the five keep no memory of crypto or business: no list, no pot, no such words in what they remember
assert(!('SHOP' in H) && !('POT' in H), 'the house has no price list and no pot');
const MONEY = /\b(sol|solana|devnet|crypto|coins?|tokens?|wallet|lamports?|mint|nft|prices?|priced|pot|money|buys?|bought|sell|earn|business|market|trade|economy|cash|pay|paid)\b/i;
for (const r of C) for (const t of [r.decided, r.keeper || '', ...(r.alert ? [r.alert.text] : []), ...r.lines.map(l => l.text)]) assert(!MONEY.test(t), `round ${r.n} remembers money: ${t.slice(0, 60)}`);
for (const r of houses) if (r.alert) assert(H.FIVE.includes(r.alert.on) && r.alert.text.length <= 140 && !/[<>]/.test(r.alert.text), 'an alert lands on one of the five with plain short text');
for (const r of houses) if (r.keeper) assert(r.keeper.length <= 400 && !/[<>]/.test(r.keeper) && !/\bgod\b/i.test(r.keeper), 'the keeper speaks in plain short text');
// the page
const page = fs.readFileSync(path.join(__dirname, 'site', 'index.html'), 'utf8');
assert(/<canvas id="view"/.test(page), 'the house is drawn on a canvas');
assert(/id="log"/.test(page) && /id="say"/.test(page), 'the page keeps its log and chat box');
assert(/AI agents/.test(page), 'the page says plainly the five are AI agents');
assert(!/secretKey|privateKey|mainnet/i.test(page), 'nothing about keys or mainnet');
new vm.Script(page.match(/<script>([\s\S]*?)<\/script>/g).map(s => s.slice(8, -9)).join('\n'));
console.log(`house ok: ${C.length} rounds of memory, ${houses.length} in the house, ${spots.length} spots all connected`);
