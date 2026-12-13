// A small local chain with one token. Every change is a signed transaction,
// and only the issuer can freeze a wallet.
const { createHash, createPublicKey, generateKeyPairSync, sign: edSign, verify } = require('crypto');

const sha = text => createHash('sha256').update(text).digest('hex');
const addressOf = pub => '0x' + sha(pub).slice(0, 40);
const message = ({ type, pub, nonce, to, amount }) => Buffer.from(JSON.stringify([type, pub, nonce, to, amount]));
const publicKey = pub => createPublicKey({ key: Buffer.from(pub, 'base64'), format: 'der', type: 'spki' });
const check = (ok, why) => { if (!ok) throw new Error(why); };

function wallet() {
  const keys = generateKeyPairSync('ed25519');
  const pub = keys.publicKey.export({ type: 'spki', format: 'der' }).toString('base64');
  return { address: addressOf(pub), pub, key: keys.privateKey };
}

function sign(from, { type, to, amount = 0 }, nonce) {
  const tx = { type, pub: from.pub, nonce, to, amount };
  return { ...tx, sig: edSign(null, message(tx), from.key).toString('base64') };
}

function create(genesis) {
  const balances = new Map(Object.entries(genesis.balances));
  const nonces = new Map(), frozen = new Set(), blocks = [];
  const balance = address => balances.get(address) || 0;
  const nonce = address => nonces.get(address) || 0;
  let head = sha(JSON.stringify(genesis));

  const rules = {
    send(from, { to, amount }) {
      check(!frozen.has(from), 'wallet is frozen');
      check(Number.isSafeInteger(amount) && amount > 0, 'amount must be a positive whole number');
      check(/^0x[0-9a-f]{40}$/.test(to), 'bad address');
      check(balance(from) >= amount, 'not enough funds');
      balances.set(from, balance(from) - amount);
      balances.set(to, balance(to) + amount);
    },
    freeze(from, { to }) {
      check(from === genesis.issuer, 'only the issuer can freeze');
      frozen.add(to);
    },
  };

  function submit(tx) {
    const from = addressOf(tx.pub);
    check(verify(null, message(tx), publicKey(tx.pub), Buffer.from(tx.sig, 'base64')), 'bad signature');
    check(tx.nonce === nonce(from), 'transaction already used or out of order');
    check(Object.hasOwn(rules, tx.type), 'unknown transaction');
    rules[tx.type](from, tx);
    nonces.set(from, tx.nonce + 1);
    head = sha(JSON.stringify([head, tx]));
    blocks.push({ from, tx: { ...tx }, hash: head });
    return head;
  }

  return { submit, balance, nonce, blocks, frozen: address => frozen.has(address) };
}

// Rebuild a chain from its history. Throws if any block was altered.
function replay(genesis, blocks) {
  const chain = create(genesis);
  for (const block of blocks) check(chain.submit(block.tx) === block.hash, 'history was altered');
  return chain;
}

module.exports = { wallet, sign, create, replay };
