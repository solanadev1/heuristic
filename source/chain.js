// A toy ledger: balances, blocks and an issuer's freeze switch. Fake money, not a real chain.
const Chain = (() => {
  const digest = str => {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
    return (h >>> 0).toString(16).padStart(8, '0');
  };
  // who can freeze each token. The native coin has nobody to call.
  const ISSUER = { tUSD: 'TETHER', cUSD: 'CIRCLE', HRC: null };

  function create() {
    const balances = new Map(), frozen = new Set(), blocks = [], history = [];
    let sealed = 0;
    const key = (wallet, token) => `${wallet}/${token}`;
    const balance = (wallet, token) => balances.get(key(wallet, token)) || 0;
    const add = (wallet, token, amount) => balances.set(key(wallet, token), balance(wallet, token) + amount);
    const record = (from, to, token, amount, memo) => {
      const tx = { n: history.length, from, to, token, amount, memo };
      tx.id = digest(`${tx.n}:${from}>${to}:${amount}${token}`);
      history.push(tx);
      return tx;
    };
    const move = (from, to, token, amount, memo) => {
      add(from, token, -amount);
      add(to, token, amount);
      return record(from, to, token, amount, memo);
    };
    const isFrozen = (wallet, token) => frozen.has(key(wallet, token));

    return {
      blocks, history, balance, isFrozen,
      mint(to, token, amount, memo = 'mint') {
        add(to, token, amount);
        return record('MINT', to, token, amount, memo);
      },
      send(from, to, token, amount, memo = '') {
        if (!(amount > 0) || from === to || isFrozen(from, token) || balance(from, token) < amount) return null;
        return move(from, to, token, amount, memo);
      },
      freeze(wallet, token) {
        if (!ISSUER[token] || isFrozen(wallet, token)) return false;
        frozen.add(key(wallet, token));
        record(ISSUER[token], wallet, token, balance(wallet, token), 'FREEZE');
        return true;
      },
      // only the issuer can pull money out of a wallet, and only once it is frozen
      seize(from, to, token) {
        const amount = balance(from, token);
        return isFrozen(from, token) && amount ? move(from, to, token, amount, 'returned') : null;
      },
      seal(time) {
        if (sealed === history.length) return null;
        const prev = blocks.length ? blocks[blocks.length - 1].hash : '00000000';
        const block = { height: blocks.length + 1, time, prev, txs: history.slice(sealed) };
        block.hash = digest(prev + block.height + block.txs.map(t => t.id).join(''));
        sealed = history.length;
        blocks.push(block);
        return block;
      },
      supply(token) {
        let total = 0;
        for (const [k, v] of balances) if (k.endsWith('/' + token)) total += v;
        return total;
      },
    };
  }
  return { create, ISSUER };
})();
if (typeof module !== 'undefined') module.exports = Chain;
