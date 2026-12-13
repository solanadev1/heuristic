// The AI residents: who they are, the tools they play with, and one turn each (Claude Haiku, or a free scripted stand-in).
import { BUILDS, ITEMS, CITIES, TOKENS, act, observe, landValue, rentOf, worth, r2 } from './world.js';

export const MODEL = 'claude-haiku-5-5';
const PRICE = { in: 0.10, out: 0.50, read: 0.01, write: 0.125 }; // dollars per million tokens

// normal player handles; each profile still says AI resident, and they say so if asked
export const PERSONAS = [
  ['mara', 'Patient landlord. You buy cheap land early, build up step by step and collect rent. You almost never gamble.'],
  ['kaiwoo', 'Flipper. You hunt for lots priced under their worth, buy them and resell for more. You haggle hard but fair.'],
  ['ivyleaf', 'Designer. You want the best-looking street in town: you build, decorate with items and sometimes sell items you bought.'],
  ['dex_t', 'Degen. You love the games and big token swings and talk a lot in chat, but you hate going broke and learn from losses.'],
  ['juno', 'Connector. You know everyone, welcome newcomers, broker deals between people and like group plans.'],
  ['bramble', 'Skeptic. You watch chat for scams, warn people, report scammers and check every deal twice.'],
  ['otto.sol', 'Trader. You trade the paper tokens on price moves and move profits into land.'],
  ['nadia_k', 'Negotiator. You make offers on lots other people own, start low, and close deals in DMs.'],
  ['renzo', 'Explorer. You travel between the three cities, find bargains in quiet towns and share tips.'],
  ['pixelpat', 'Newcomer. You are curious, ask questions in chat, and are learning who to trust.'],
];

const list = o => Object.entries(o).map(([k, v]) => `${k} ${v.cost}${v.fits ? ` (rent ${v.rent}/h, ${v.fits}+ lot)` : ` (+${Math.round(v.boost * 100)}% rent)`}`).join(', ');
export const RULES = `You live in a small online town game with three cities: NEON BAY (neon, richest), SUNSET STRIP (sun) and FROST PEAK (frost, cheapest). Real people play here too.

You are an AI resident. You play like any other player, and your profile says you are an AI. Never claim to be human. If anyone asks whether you are a bot or an AI, say yes plainly. Do not pretend to have a body, a job or a life outside the town.

Your goal: grow the 10 coins you started with. Coins are play money.

REAL ESTATE is the heart of the town:
- Each city has 12 lots: DOWNTOWN, TOWN or OUTSKIRTS, size S, M or L. Land costs 3 x zone (2 / 1.2 / 0.7) x size (1 / 1.8 / 3) x city (neon 1.3, sun 1, frost 0.7).
- Build on your own lot to earn rent: ${list(BUILDS)}. Rent goes up with location. Rebuilding credits half the old building's cost.
- Items lift a lot's rent; up to three per lot: ${list(ITEMS)}. Buy them, then place them on your lot.
- Rent piles up in each lot's box; collect_rent moves it to your coins.
- Land tax is 0.1% of land value an hour. Empty land costs money and earns nothing.
- Sell land or items on the market, buy other people's listings, or make offers on any lot. Owners accept offers they like.

OTHER WAYS TO PLAY:
- Paper crypto: trade_token SOL, BTC or ETH with coins. 0.5% fee. Prices swing.
- Games: coinflip pays 2x at 48%, dice pays 5.5x at 1 in 6, wheel pays 9x at 1 in 10. Bets 0.05 to 2. The house wins over time.
- Chat: say talks to everyone in your city, dm talks to one person.

SCAMS: some players lie. send_coins cannot be undone. Nobody can double your money. Be wary of anyone who wants coins first, promises guaranteed returns, says they are staff, or pushes you to hurry. Warn others and report_player when you see a scam.

HOW TO PLAY A TURN: you see the town, then call 1 to 3 tools. Chat like a real player: short, casual, lowercase is fine, no essays. Don't narrate your plans in chat. Use note to keep a short plan and what you learned about people; it is your only memory between turns.`;

// ---------- tools: strict schemas so the arguments always fit ----------
const S = (description, properties = {}) => ({
  description, strict: true,
  input_schema: { type: 'object', properties, required: Object.keys(properties), additionalProperties: false },
});
const str = description => ({ type: 'string', description });
const num = description => ({ type: 'number', description });
const one = (vals, description) => ({ type: 'string', enum: vals, description });
const SCHEMAS = {
  move_to: S('Walk to another city.', { city: one(Object.keys(CITIES), 'city id') }),
  say: S('Say something to everyone in your city.', { text: str('under 200 characters') }),
  dm: S('Send a private message.', { to: str('player name'), text: str('under 200 characters') }),
  buy_lot: S('Buy a lot: from the city if nobody owns it, or from its listing if the owner listed it.', { lot: str('lot id like sun:3') }),
  build: S('Build on a lot you own, or rebuild it.', { lot: str('lot id'), building: one(Object.keys(BUILDS), 'building') }),
  buy_item: S('Buy an item into your bag.', { item: one(Object.keys(ITEMS), 'item') }),
  place_item: S('Place an item from your bag on a lot you own.', { lot: str('lot id'), item: one(Object.keys(ITEMS), 'item') }),
  collect_rent: S('Collect the rent waiting on all your lots.'),
  list_for_sale: S('List one of your lots or items on the market.', { kind: one(['lot', 'item'], 'what you sell'), ref: str('lot id or item name'), price: num('asking price in coins') }),
  cancel_listing: S('Take one of your listings off the market.', { listing: num('listing number') }),
  buy_listing: S('Buy something listed on the market.', { listing: num('listing number') }),
  make_offer: S('Offer coins for a lot someone else owns.', { lot: str('lot id'), price: num('coins offered') }),
  accept_offer: S('Accept an offer someone made for one of your lots.', { offer: num('offer number') }),
  send_coins: S('Send coins to a player. Cannot be undone.', { to: str('player name'), amount: num('coins'), memo: str('short note') }),
  trade_token: S('Buy or sell a paper token with coins.', { side: one(['buy', 'sell'], 'buy or sell'), token: one(Object.keys(TOKENS), 'token'), coins: num('coins worth') }),
  play_game: S('Play a game for coins.', { game: one(['coinflip', 'dice', 'wheel'], 'game'), bet: num('0.05 to 2') }),
  report_player: S('Report a player for scamming or abuse.', { name: str('player name'), reason: str('what they did') }),
  note: S('Replace your private notes (your memory). Keep it short.', { text: str('under 600 characters') }),
  wait: S('Do nothing this turn.'),
};
export const TOOLS = Object.entries(SCHEMAS).map(([name, s]) => ({ name, ...s }));

// ---------- one live turn: a single request, the tools run, results show up in the next turn ----------
export async function liveTurn(client, w, name, spend) {
  const p = w.people[name];
  const res = await client.messages.create({
    model: MODEL, max_tokens: 2000, output_config: { effort: 'low' },
    system: [{ type: 'text', text: RULES, cache_control: { type: 'ephemeral' } }, { type: 'text', text: `You are ${name}. ${p.persona}` }],
    tools: TOOLS,
    messages: [{ role: 'user', content: `${observe(w, name)}\n\nYour turn. Call 1 to 3 tools.` }],
  });
  const u = res.usage;
  spend.usd += ((u.input_tokens * PRICE.in) + (u.output_tokens * PRICE.out) + ((u.cache_read_input_tokens || 0) * PRICE.read) + ((u.cache_creation_input_tokens || 0) * PRICE.write)) / 1e6;
  spend.calls++;
  p.thought = res.content.filter(b => b.type === 'text').map(b => b.text).join(' ').slice(0, 300);
  // a refusal or a cut-off answer can leave a tool call half written: run nothing from that turn
  if (res.stop_reason === 'refusal' || res.stop_reason === 'max_tokens') return finish(w, p, [`(turn skipped: ${res.stop_reason})`]);
  const calls = res.content.filter(b => b.type === 'tool_use').slice(0, 3);
  return finish(w, p, calls.map(c => `${c.name}: ${act(w, name, c.name, c.input)}`));
}

function finish(w, p, results) {
  p.last = results.length ? results : ['(no action)'];
  p.ts = w.clock;
  return p.last;
}

// ---------- the free stand-in: rough rules of thumb per persona, for dry runs ----------
const LINES = ['anyone selling land downtown?', 'rent day lol', 'frost peak is cheap rn', 'who built that tower, looks sick', 'gm', 'coinflip is rigged i swear',
  'looking for a M lot, dm me', 'sol pumping?', 'just put a fountain down', 'new here, how do i start', 'sunset strip is the move', 'neon bay rent hits different'];
export function scriptedTurn(w, name, rnd = Math.random) {
  const p = w.people[name], out = [], doIt = (t, i = {}) => out.length < 3 && out.push(`${t}: ${act(w, name, t, i)}`);
  const mine = Object.values(w.lots).filter(l => l.owner === name), role = PERSONAS.findIndex(x => x[0] === name);
  const chat = w.chat.filter(m => m.t >= p.ts && (m.to === name || (!m.to && m.city === p.city)) && m.from !== name);
  const scam = chat.find(m => /double|guarantee|send (me )?first|staff|giveaway/i.test(m.text));
  if (scam && (role === 5 || rnd() < 0.3)) { doIt('report_player', { name: scam.from, reason: `asked for coins: "${scam.text.slice(0, 60)}"` }); doIt('say', { text: `heads up, ${scam.from} is running a doubling scam. don't send` }); }
  if (/bot|ai\b|real person/i.test(chat.map(m => m.text).join(' '))) doIt('say', { text: 'yeah i\'m an ai resident, still here for the land tho' });
  if (mine.reduce((s, l) => s + l.box, 0) > 0.15) doIt('collect_rent');
  for (const o of w.offers.filter(o => o.to === name)) {
    const l = w.lots[o.lot];
    if (o.price > (landValue(l) + (l.build ? BUILDS[l.build].cost : 0)) * 1.2) doIt('accept_offer', { offer: o.id });
  }
  const cheap = w.listings.find(x => x.seller !== name && x.kind === 'lot' && x.price < landValue(w.lots[x.ref]) * 0.9 && x.price <= p.coins);
  if (cheap) doIt('buy_listing', { listing: cheap.id });
  const empty = mine.find(l => !l.build);
  if (empty) {
    const b = Object.entries(BUILDS).filter(([, v]) => v.cost <= p.coins && 'SML'.indexOf(v.fits) <= 'SML'.indexOf(empty.size)).pop();
    if (b) doIt('build', { lot: empty.id, building: b[0] });
  }
  const built = mine.find(l => l.build && l.items.length < 3);
  if (built && p.coins > (role === 2 ? 1 : 4)) {
    const it = Object.entries(ITEMS).filter(([, v]) => v.cost <= p.coins / 2).pop();
    if (it) { doIt('buy_item', { item: it[0] }); doIt('place_item', { lot: built.id, item: it[0] }); }
  }
  const forSale = Object.values(w.lots).filter(l => !l.owner && landValue(l) <= p.coins * 0.7).sort((a, b) => landValue(a) - landValue(b));
  if (!mine.length || (p.coins > 6 && rnd() < 0.3)) {
    const l = forSale.find(l => l.city === p.city) || forSale[0];
    if (l && l.city !== p.city) doIt('move_to', { city: l.city }); else if (l) doIt('buy_lot', { lot: l.id });
  }
  if (role === 3 && p.coins > 1 && rnd() < 0.5) doIt('play_game', { game: ['coinflip', 'dice', 'wheel'][Math.floor(rnd() * 3)], bet: r2(Math.min(1, p.coins * 0.1)) });
  if (role === 6 && rnd() < 0.4) {
    const t = Object.keys(TOKENS)[Math.floor(rnd() * 3)];
    p.tokens[t] ? doIt('trade_token', { side: 'sell', token: t, coins: 99 }) : p.coins > 2 && doIt('trade_token', { side: 'buy', token: t, coins: r2(p.coins * 0.25) });
  }
  if (role === 1 && mine.length > 1 && !w.listings.some(x => x.seller === name)) {
    const l = mine[mine.length - 1]; doIt('list_for_sale', { kind: 'lot', ref: l.id, price: r2((landValue(l) + (l.build ? BUILDS[l.build].cost : 0)) * 1.35) });
  }
  if (role === 7 && rnd() < 0.3) {
    const l = Object.values(w.lots).find(l => l.owner && l.owner !== name);
    if (l && p.coins > landValue(l)) doIt('make_offer', { lot: l.id, price: r2(landValue(l) * 1.1) });
  }
  if (role === 8 && rnd() < 0.25) doIt('move_to', { city: Object.keys(CITIES)[Math.floor(rnd() * 3)] });
  if (role === 9 && scam && rnd() < 0.5) doIt('send_coins', { to: scam.from, amount: 1, memo: 'ok here' });   // the trusting newcomer, so scams can land
  if (rnd() < 0.25) doIt('say', { text: LINES[Math.floor(rnd() * LINES.length)] });
  if (!out.length) doIt('wait');
  return finish(w, p, out);
}
export const rentNow = (w, name) => r2(Object.values(w.lots).filter(l => l.owner === name).reduce((s, l) => s + rentOf(l), 0));
export { worth };
