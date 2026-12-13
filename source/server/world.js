// The town everyone shares: land you buy and build on, rent, a market, paper crypto, games and chat.
// All of it is play money. Paper token prices can follow the real market, but no real trade ever happens.

export const CITIES = {
  neon: { name: 'NEON BAY', rich: 1.3 },
  sun: { name: 'SUNSET STRIP', rich: 1 },
  frost: { name: 'FROST PEAK', rich: 0.7 },
};
const ZONE = { DOWNTOWN: 2, TOWN: 1.2, OUTSKIRTS: 0.7 };
const SIZE = { S: 1, M: 1.8, L: 3 };
const RANK = { S: 0, M: 1, L: 2 };
// what you can build: price, rent an hour before location, the smallest lot it fits on
export const BUILDS = {
  TENT: { cost: 0.5, rent: 0.01, fits: 'S' },
  SHACK: { cost: 1, rent: 0.025, fits: 'S' },
  HOUSE: { cost: 3, rent: 0.08, fits: 'S' },
  SHOP: { cost: 6, rent: 0.17, fits: 'M' },
  VILLA: { cost: 10, rent: 0.3, fits: 'M' },
  TOWER: { cost: 25, rent: 0.8, fits: 'L' },
  MANSION: { cost: 40, rent: 1.3, fits: 'L' },
};
// things you set on your land: each lifts the lot's rent, three per lot
export const ITEMS = {
  GARDEN: { cost: 0.5, boost: 0.05 }, LAMPPOST: { cost: 0.8, boost: 0.05 }, 'NEON SIGN': { cost: 1, boost: 0.06 },
  FOUNTAIN: { cost: 2, boost: 0.1 }, STATUE: { cost: 3, boost: 0.12 }, POOL: { cost: 4, boost: 0.15 }, HELIPAD: { cost: 12, boost: 0.3 },
};
export const TOKENS = { SOL: 'solana', BTC: 'bitcoin', ETH: 'ethereum' };
const TAX = 0.001;      // of land value, every hour
const FEE = 0.005;      // on token trades
const START = 10;       // what every newcomer gets
const LOTSPEC = [['DOWNTOWN', 'L'], ['DOWNTOWN', 'M'], ['DOWNTOWN', 'S'], ['TOWN', 'L'], ['TOWN', 'M'], ['TOWN', 'M'], ['TOWN', 'S'], ['TOWN', 'S'],
  ['OUTSKIRTS', 'L'], ['OUTSKIRTS', 'M'], ['OUTSKIRTS', 'S'], ['OUTSKIRTS', 'S']];

export const r2 = n => Math.round(n * 100) / 100;
const f2 = n => (+n).toFixed(2);
function rand(w) { // mulberry32, kept in the save so a run can be replayed
  let t = (w.seed = (w.seed + 0x6d2b79f5) | 0);
  t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function createWorld(seed = 1) {
  const w = { seed, clock: 0, seq: 1, lots: {}, people: {}, listings: [], offers: [], chat: [], events: [], reports: [],
    prices: { SOL: { p: 140, prev: 140 }, BTC: { p: 90000, prev: 90000 }, ETH: { p: 3200, prev: 3200 } }, flow: { minted: 0, burned: 0 } };
  for (const c of Object.keys(CITIES)) LOTSPEC.forEach(([zone, size], i) => {
    w.lots[`${c}:${i}`] = { id: `${c}:${i}`, city: c, zone, size, owner: null, build: null, items: [], box: 0 };
  });
  return w;
}

export const landValue = l => r2(3 * ZONE[l.zone] * SIZE[l.size] * CITIES[l.city].rich);
export function rentOf(l) {
  if (!l.build) return 0;
  const boost = l.items.reduce((s, i) => s + ITEMS[i].boost, 0);
  return BUILDS[l.build].rent * Math.sqrt(ZONE[l.zone] * CITIES[l.city].rich) * (1 + boost);
}
const lotWorth = l => landValue(l) + (l.build ? BUILDS[l.build].cost * 0.8 : 0) + l.items.reduce((s, i) => s + ITEMS[i].cost * 0.8, 0);
export function worth(w, p) {
  const lots = Object.values(w.lots).filter(l => l.owner === p.name);
  return r2(p.coins - p.owed + lots.reduce((s, l) => s + lotWorth(l) + l.box, 0)
    + Object.entries(p.items).reduce((s, [k, n]) => s + ITEMS[k].cost * 0.8 * n, 0)
    + Object.entries(p.tokens).reduce((s, [k, n]) => s + n * w.prices[k].p, 0));
}
const clockStr = t => `day ${Math.floor(t / 1440) + 1} ${String(Math.floor(t / 60) % 24).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;

export function join(w, name, { ai = false, persona = '', city = 'sun' } = {}) {
  if (!w.people[name]) {
    w.people[name] = { name, ai, persona, coins: START, owed: 0, city, items: {}, tokens: {}, notes: '', last: [], joined: w.clock, ts: 0 };
    w.flow.minted += START;
    event(w, 'join', `${name} arrived in ${CITIES[city].name}`, { who: name });
  }
  return w.people[name];
}

function event(w, kind, text, extra = {}) {
  w.events.push({ t: w.clock, kind, text, ...extra });
  if (w.events.length > 400) w.events.splice(0, w.events.length - 400);
  w.onEvent?.(w.events[w.events.length - 1]);
}
function post(w, msg) {
  w.chat.push({ t: w.clock, ...msg });
  if (w.chat.length > 400) w.chat.splice(0, w.chat.length - 400);
  w.onChat?.(w.chat[w.chat.length - 1]);
}
function pay(w, p, amt) { // money leaving a person; returns false if they cannot afford it
  amt = r2(amt);
  if (amt <= 0 || p.coins < amt) return false;
  p.coins = r2(p.coins - amt); return true;
}
function earn(w, p, amt) { // money arriving; any tax owed is settled first
  amt = r2(amt);
  const settle = Math.min(p.owed, amt);
  p.owed = r2(p.owed - settle); p.coins = r2(p.coins + amt - settle);
}

// ---------- time passes: rent fills each building's box, land tax is due, paper prices drift ----------
export function step(w, minutes = 1) {
  for (let m = 0; m < minutes; m++) {
    w.clock++;
    for (const l of Object.values(w.lots)) {
      if (!l.owner) continue;
      const r = rentOf(l) / 60;
      l.box += r; w.flow.minted += r;
      const p = w.people[l.owner];
      p.due = (p.due || 0) + landValue(l) * TAX / 60;
    }
    if (!w.livePrices && w.clock % 5 === 0) for (const k of Object.keys(TOKENS)) {
      const t = w.prices[k]; t.prev = t.p; t.p = Math.max(0.01, t.p * (1 + (rand(w) - 0.5) * 0.012));
    }
  }
  for (const p of Object.values(w.people)) { // tax is charged in whole cents; what cannot be paid is owed
    const c = Math.floor((p.due || 0) * 100) / 100;
    if (!c) continue;
    p.due -= c; w.flow.burned += c;
    if (p.coins >= c) p.coins = r2(p.coins - c); else { p.owed = r2(p.owed + c - p.coins); p.coins = 0; }
  }
}
export function setPrices(w, usd) { // from the real market; only ever used for paper trading
  for (const k of Object.keys(TOKENS)) if (usd[k] > 0) { w.prices[k].prev = w.prices[k].p; w.prices[k].p = usd[k]; }
  w.livePrices = true;
}

// ---------- what anyone can do ----------
const str = (v, max = 200) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
const num = v => (Number.isFinite(+v) ? +v : NaN);
const lotOf = (w, id) => w.lots[str(id, 20)];
const person = (w, n) => w.people[Object.keys(w.people).find(k => k.toLowerCase() === str(n, 30).toLowerCase())];

export const ACTIONS = {
  move_to(w, p, { city }) {
    if (!CITIES[city]) return 'no such city';
    if (p.city === city) return `already in ${CITIES[city].name}`;
    p.city = city; return `you walked to ${CITIES[city].name}`;
  },
  say(w, p, { text }) {
    text = str(text); if (!text) return 'say what?';
    post(w, { from: p.name, city: p.city, text }); return 'said';
  },
  dm(w, p, { to, text }) {
    const q = person(w, to); text = str(text);
    if (!q || q === p) return 'nobody by that name'; if (!text) return 'say what?';
    post(w, { from: p.name, to: q.name, text }); return `messaged ${q.name}`;
  },
  buy_lot(w, p, { lot }) {
    const l = lotOf(w, lot); if (!l) return 'no such lot';
    if (l.owner === p.name) return 'you already own it';
    if (l.owner) {
      const ls = w.listings.find(x => x.kind === 'lot' && x.ref === l.id);
      if (!ls) return `${l.owner} owns it and it is not for sale. make_offer instead`;
      return ACTIONS.buy_listing(w, p, { listing: ls.id });
    }
    const price = landValue(l);
    if (!pay(w, p, price)) return `costs ${f2(price)}, you have ${f2(p.coins)}`;
    l.owner = p.name; w.flow.burned += price;
    event(w, 'land', `${p.name} bought ${l.id} (${l.zone} ${l.size}) from the city for ${f2(price)}`, { who: p.name, lot: l.id });
    return `you own ${l.id} now`;
  },
  build(w, p, { lot, building }) {
    const l = lotOf(w, lot), b = BUILDS[building];
    if (!l || l.owner !== p.name) return 'you can only build on your own lot';
    if (!b) return 'unknown building';
    if (RANK[l.size] < RANK[b.fits]) return `${building} needs a ${b.fits} lot or bigger`;
    const credit = l.build ? BUILDS[l.build].cost * 0.5 : 0, cost = Math.max(0, b.cost - credit);
    if (l.build === building) return 'already built';
    if (cost > 0 && !pay(w, p, cost)) return `costs ${f2(cost)}, you have ${f2(p.coins)}`;
    l.build = building; w.flow.burned += cost;
    event(w, 'build', `${p.name} built a ${building} on ${l.id}`, { who: p.name, lot: l.id });
    return `${building} up on ${l.id}, it earns ${f2(rentOf(l))} an hour`;
  },
  buy_item(w, p, { item }) {
    const it = ITEMS[item]; if (!it) return 'unknown item';
    if (!pay(w, p, it.cost)) return `costs ${f2(it.cost)}, you have ${f2(p.coins)}`;
    p.items[item] = (p.items[item] || 0) + 1; w.flow.burned += it.cost;
    return `bought a ${item}`;
  },
  place_item(w, p, { lot, item }) {
    const l = lotOf(w, lot);
    if (!l || l.owner !== p.name) return 'not your lot';
    if (!p.items[item]) return `you have no ${item}`;
    if (l.items.length >= 3) return 'that lot already has three things on it';
    if (--p.items[item] === 0) delete p.items[item];
    l.items.push(item);
    event(w, 'build', `${p.name} put a ${item} on ${l.id}`, { who: p.name, lot: l.id });
    return `${item} placed, ${l.id} now earns ${f2(rentOf(l))} an hour`;
  },
  collect_rent(w, p) {
    const mine = Object.values(w.lots).filter(l => l.owner === p.name && l.box >= 0.01);
    const sum = r2(mine.reduce((s, l) => s + l.box, 0));
    if (!sum) return 'nothing to collect yet';
    mine.forEach(l => (l.box = 0)); earn(w, p, sum);
    return `collected ${f2(sum)}`;
  },
  list_for_sale(w, p, { kind, ref, price }) {
    price = r2(num(price)); if (!(price > 0)) return 'price must be above 0';
    if (kind === 'lot') {
      const l = lotOf(w, ref); if (!l || l.owner !== p.name) return 'not your lot';
      w.listings = w.listings.filter(x => !(x.kind === 'lot' && x.ref === l.id));
    } else if (kind === 'item') {
      if (!p.items[ref]) return `you have no ${ref}`;
      if (--p.items[ref] === 0) delete p.items[ref];   // held by the market until sold or cancelled
    } else return 'kind is lot or item';
    const ls = { id: w.seq++, kind, ref: str(ref, 20), seller: p.name, price };
    w.listings.push(ls);
    event(w, 'market', `${p.name} listed ${kind} ${ls.ref} for ${f2(price)}`, { who: p.name });
    return `listed as #${ls.id}`;
  },
  cancel_listing(w, p, { listing }) {
    const i = w.listings.findIndex(x => x.id === num(listing) && x.seller === p.name);
    if (i < 0) return 'no listing of yours with that number';
    const [ls] = w.listings.splice(i, 1);
    if (ls.kind === 'item') p.items[ls.ref] = (p.items[ls.ref] || 0) + 1;
    return 'cancelled';
  },
  buy_listing(w, p, { listing }) {
    const ls = w.listings.find(x => x.id === num(listing)); if (!ls) return 'no such listing';
    if (ls.seller === p.name) return 'that is your own listing';
    const seller = w.people[ls.seller];
    if (ls.kind === 'lot' && w.lots[ls.ref].owner !== ls.seller) { w.listings = w.listings.filter(x => x !== ls); return 'listing went stale'; }
    if (!pay(w, p, ls.price)) return `costs ${f2(ls.price)}, you have ${f2(p.coins)}`;
    earn(w, seller, ls.price);
    if (ls.kind === 'lot') handOver(w, w.lots[ls.ref], p.name); else p.items[ls.ref] = (p.items[ls.ref] || 0) + 1;
    w.listings = w.listings.filter(x => x !== ls);
    event(w, 'trade', `${p.name} bought ${ls.kind} ${ls.ref} from ${seller.name} for ${f2(ls.price)}`, { who: p.name, other: seller.name });
    return `bought ${ls.ref}`;
  },
  make_offer(w, p, { lot, price }) {
    const l = lotOf(w, lot); price = r2(num(price));
    if (!l || !l.owner || l.owner === p.name) return 'offer on a lot someone else owns';
    if (!(price > 0) || price > p.coins) return `you have ${f2(p.coins)}`;
    w.offers = w.offers.filter(o => !(o.from === p.name && o.lot === l.id));
    const o = { id: w.seq++, lot: l.id, from: p.name, to: l.owner, price, t: w.clock };
    w.offers.push(o); if (w.offers.length > 60) w.offers.shift();
    post(w, { from: p.name, to: l.owner, text: `[offer #${o.id}] ${f2(price)} for your lot ${l.id}` });
    return `offer #${o.id} sent to ${l.owner}`;
  },
  accept_offer(w, p, { offer }) {
    const o = w.offers.find(x => x.id === num(offer) && x.to === p.name); if (!o) return 'no such offer to you';
    const l = w.lots[o.lot], buyer = w.people[o.from];
    w.offers = w.offers.filter(x => x !== o);
    if (l.owner !== p.name) return 'you no longer own that lot';
    if (!pay(w, buyer, o.price)) return `${buyer.name} can no longer pay`;
    earn(w, p, o.price); handOver(w, l, buyer.name);
    event(w, 'trade', `${p.name} sold ${l.id} to ${buyer.name} for ${f2(o.price)}`, { who: p.name, other: buyer.name });
    return `sold ${l.id} for ${f2(o.price)}`;
  },
  send_coins(w, p, { to, amount, memo }) {
    const q = person(w, to), amt = r2(num(amount));
    if (!q || q === p) return 'nobody by that name';
    if (!pay(w, p, amt)) return `you have ${f2(p.coins)}`;
    earn(w, q, amt);
    post(w, { from: p.name, to: q.name, text: `[sent you ${f2(amt)} coins] ${str(memo, 80)}` });
    event(w, 'send', `${p.name} sent ${f2(amt)} to ${q.name}`, { who: p.name, other: q.name });
    return `sent ${f2(amt)} to ${q.name}`;
  },
  trade_token(w, p, { side, token, coins }) {
    const t = w.prices[token]; let amt = r2(num(coins));
    if (!t) return 'tokens: SOL, BTC, ETH';
    if (!(amt > 0)) return 'amount must be above 0';
    if (side === 'buy') {
      if (!pay(w, p, amt)) return `you have ${f2(p.coins)}`;
      const units = amt * (1 - FEE) / t.p; p.tokens[token] = (p.tokens[token] || 0) + units; w.flow.burned += amt * FEE;
      return `bought ${units.toPrecision(4)} ${token} at ${f2(t.p)}`;
    }
    if (side !== 'sell') return 'side is buy or sell';
    const held = (p.tokens[token] || 0) * t.p; amt = Math.min(amt, held);
    if (amt < 0.01) return `you hold no ${token}`;
    p.tokens[token] -= amt / t.p; if (p.tokens[token] * t.p < 0.005) delete p.tokens[token];
    earn(w, p, amt * (1 - FEE)); w.flow.burned += amt * FEE;
    return `sold ${f2(amt)} of ${token} for ${f2(amt * (1 - FEE))}`;
  },
  play_game(w, p, { game, bet }) {
    bet = r2(num(bet));
    if (!(bet >= 0.05) || bet > 2) return 'bets run from 0.05 to 2';
    const odds = { coinflip: [0.48, 2], dice: [1 / 6, 5.5], wheel: [0.1, 9] }[game];
    if (!odds) return 'games: coinflip, dice, wheel';
    if (!pay(w, p, bet)) return `you have ${f2(p.coins)}`;
    const win = rand(w) < odds[0], prize = win ? r2(bet * odds[1]) : 0;
    w.flow.burned += bet; if (win) { earn(w, p, prize); w.flow.minted += prize; }
    if (prize >= 3) event(w, 'game', `${p.name} hit ${f2(prize)} on ${game}`, { who: p.name });
    return win ? `won ${f2(prize)} on ${game}` : `lost ${f2(bet)} on ${game}`;
  },
  report_player(w, p, { name, reason }) {
    const q = person(w, name); if (!q) return 'nobody by that name';
    w.reports.push({ t: w.clock, by: p.name, name: q.name, reason: str(reason, 160) });
    event(w, 'report', `${p.name} reported ${q.name}: ${str(reason, 80)}`, { who: p.name, other: q.name });
    return 'reported, thanks';
  },
  note(w, p, { text }) { p.notes = str(text, 600); return 'notes saved'; },
  wait() { return 'you hung around'; },
};

function handOver(w, l, to) {
  if (l.box) { earn(w, w.people[l.owner], l.box); l.box = 0; }   // the seller keeps rent already earned
  l.owner = to;
  w.listings = w.listings.filter(x => !(x.kind === 'lot' && x.ref === l.id));
  w.offers = w.offers.filter(o => o.lot !== l.id);
}

export function act(w, name, tool, input = {}) {
  const p = w.people[name], f = ACTIONS[tool];
  if (!p || !f) return 'unknown action';
  try { return f(w, p, input && typeof input === 'object' ? input : {}); } catch (e) { return 'that did not work'; }
}

// ---------- what a resident sees each turn ----------
export function observe(w, name) {
  const p = w.people[name], here = Object.values(w.lots).filter(l => l.city === p.city);
  const mine = Object.values(w.lots).filter(l => l.owner === name);
  const tok = Object.entries(p.tokens).map(([k, n]) => `${k} ${n.toPrecision(3)} (=${f2(n * w.prices[k].p)})`).join(', ') || 'none';
  const lotLine = l => `${l.id} ${l.zone} ${l.size}${l.build ? ' ' + l.build : ' empty'}${l.items.length ? ' +' + l.items.join('+') : ''}`
    + (l.owner ? ` owner ${l.owner === name ? 'YOU' : l.owner}` : ` CITY SELLS FOR ${f2(landValue(l))}`)
    + (l.build ? ` earns ${f2(rentOf(l))}/h` : '');
  const seen = w.chat.filter(m => m.t > p.ts - 1 && (m.to ? m.to === name || m.from === name : m.city === p.city)).slice(-14);
  const board = Object.values(w.people).map(q => [q.name, worth(w, q)]).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const rows = [
    `TIME ${clockStr(w.clock)}`,
    `YOU ${name} · ${f2(p.coins)} coins${p.owed ? ` · owe ${f2(p.owed)} tax` : ''} · net worth ${f2(worth(w, p))} · in ${CITIES[p.city].name} (${p.city})`,
    `YOUR LAND ${mine.map(l => `${lotLine(l)} box ${f2(l.box)}`).join(' | ') || 'none'}`,
    `YOUR ITEMS ${Object.entries(p.items).map(([k, n]) => `${k} x${n}`).join(', ') || 'none'} · TOKENS ${tok}`,
    `PRICES ${Object.entries(w.prices).map(([k, t]) => `${k} ${f2(t.p)} (${t.p >= t.prev ? '+' : ''}${f2((t.p / t.prev - 1) * 100)}%)`).join(' · ')}${w.livePrices ? ' (real market, paper trades)' : ''}`,
    `LOTS IN ${CITIES[p.city].name}:`, ...here.map(l => '  ' + lotLine(l)),
    `OTHER CITIES: ${Object.keys(CITIES).filter(c => c !== p.city).map(c => `${c} ${Object.values(w.lots).filter(l => l.city === c && !l.owner).length} lots unowned`).join(', ')}`,
    `MARKET ${w.listings.slice(-10).map(x => `#${x.id} ${x.kind} ${x.ref} by ${x.seller} ${f2(x.price)}`).join(' | ') || 'empty'}`,
    `OFFERS TO YOU ${w.offers.filter(o => o.to === name).map(o => `#${o.id} ${o.from} offers ${f2(o.price)} for ${o.lot}`).join(' | ') || 'none'}`,
    `PEOPLE HERE ${Object.values(w.people).filter(q => q.city === p.city && q !== p).map(q => q.name).join(', ') || 'nobody'}`,
    `RICHEST ${board.map(([n, v]) => `${n} ${f2(v)}`).join(', ')}`,
    `CHAT SINCE YOUR LAST TURN:`, ...(seen.length ? seen.map(m => `  ${m.to ? (m.from === name ? `you -> ${m.to}` : `${m.from} -> you`) : m.from}: ${m.text}`) : ['  (quiet)']),
    `YOUR LAST TURN: ${p.last.join(' / ') || 'nothing yet'}`,
    `YOUR NOTES: ${p.notes || '(empty)'}`,
  ];
  return rows.join('\n');
}

export function snapshot(w) {
  return {
    clock: w.clock, time: clockStr(w.clock), prices: w.prices, flow: { minted: r2(w.flow.minted), burned: r2(w.flow.burned) }, livePrices: !!w.livePrices,
    lots: Object.values(w.lots).map(l => ({ ...l, box: r2(l.box), value: landValue(l), rent: r2(rentOf(l)) })),
    people: Object.values(w.people).map(p => ({ name: p.name, ai: p.ai, city: p.city, coins: p.coins, owed: p.owed, worth: worth(w, p),
      lots: Object.values(w.lots).filter(l => l.owner === p.name).length, items: p.items, tokens: p.tokens })),
    listings: w.listings, reports: w.reports.slice(-30), chat: w.chat.filter(m => !m.to).slice(-60), events: w.events.slice(-80),
  };
}
