// The referee. Red has stolen the vault key and tries to cash out;
// blue traces the money and asks the issuer to freeze it.
const { wallet, sign, create } = require('./chain.js');

// The rules of a round. Change them and see who it favours.
const RULES = { loot: 500_000, turns: 30, cashLimit: 50_000, issuerDelay: 2 };

const money = n => '$' + n.toLocaleString('en-US');
const short = address => address.slice(0, 8);

function play({ red = require('./red.js'), blue = require('./blue.js'), rules = RULES, log = console.log } = {}) {
  const issuer = wallet(), vault = wallet(), exit = wallet().address;
  const genesis = { issuer: issuer.address, balances: { [vault.address]: rules.loot } };
  const chain = create(genesis);
  const redTurn = red(), blueTurn = blue(), requests = [], events = [];
  let turn = 0;
  // what happened, for anything that wants to draw the round
  const note = (type, detail = {}) => events.push({ turn, type, ...detail });

  const transfers = () => chain.blocks
    .filter(b => b.tx.type === 'send')
    .map(b => ({ from: b.from, to: b.tx.to, amount: b.tx.amount }));

  // every wallet the stolen money has touched
  const trail = () => transfers().reduce(
    (seen, t) => (seen.has(t.from) && t.to !== exit ? seen.add(t.to) : seen),
    new Set([vault.address]));

  const frozenTotal = () => [...trail()].filter(chain.frozen).reduce((sum, a) => sum + chain.balance(a), 0);

  function redMoves() {
    try {
      const tx = redTurn({
        stolen: vault, exit, limit: rules.cashLimit, wallet,
        balance: chain.balance, frozen: chain.frozen,
        send: (from, to, amount) => sign(from, { type: 'send', to, amount }, chain.nonce(from.address)),
      });
      if (!tx) { note('wait'); return log('  red waits'); }
      if (tx.to === exit && tx.amount > rules.cashLimit) throw new Error('over the cash-out limit');
      const hash = chain.submit(tx);
      note('send', { from: chain.blocks.at(-1).from, to: tx.to, amount: tx.amount, hash });
      log(`  red sends ${money(tx.amount)} to ${tx.to === exit ? 'the exit' : short(tx.to)}`);
    } catch (error) {
      note('rejected', { why: String(error.message) });
      log(`  red is rejected: ${error.message}`);
    }
  }

  function issuerActs() {
    for (const { address } of requests.filter(r => r.due === turn)) {
      const hash = chain.submit(sign(issuer, { type: 'freeze', to: address }, chain.nonce(issuer.address)));
      note('freeze', { address, amount: chain.balance(address), hash });
      log(`  issuer freezes ${short(address)} holding ${money(chain.balance(address))}`);
    }
  }

  function blueMoves() {
    const address = blueTurn({
      vault: vault.address, exit, delay: rules.issuerDelay,
      transfers: transfers(), balance: chain.balance, frozen: chain.frozen,
    });
    if (!address) return;
    if (!trail().has(address)) {
      note('denied', { address });
      return log(`  issuer denies blue: ${short(address)} never held stolen money`);
    }
    // the issuer has already acted this turn, so the soonest it can answer is the next one
    const due = turn + Math.max(1, rules.issuerDelay);
    requests.push({ address, due });
    note('request', { address, due });
    log(`  blue asks the issuer to freeze ${short(address)}`);
  }

  while (turn < rules.turns) {
    log(`turn ${++turn}`);
    redMoves();
    issuerActs();
    if (chain.balance(exit) + frozenTotal() === rules.loot) break;
    blueMoves();
  }

  const cashed = chain.balance(exit), frozen = frozenTotal();
  log(`\nred cashed out ${money(cashed)}. blue froze ${money(frozen)}. still loose ${money(rules.loot - cashed - frozen)}.`);
  return { cashed, frozen, chain, genesis, vault: vault.address, exit, rules, events };
}

module.exports = { play, RULES };
if (require.main === module) play();
