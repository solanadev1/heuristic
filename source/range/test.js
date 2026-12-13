// The rules of the chain, checked. node test.js
const assert = require('assert');
const { wallet, sign, create, replay } = require('./chain.js');
const { play, RULES } = require('./play.js');

const issuer = wallet(), alice = wallet(), bob = wallet();
const genesis = { issuer: issuer.address, balances: { [alice.address]: 100 } };
const chain = create(genesis);
const tx = (from, type, to, amount) => sign(from, { type, to, amount }, chain.nonce(from.address));
const refuses = (signed, why) => assert.throws(() => chain.submit(signed), { message: why });

const payment = tx(alice, 'send', bob.address, 40);
refuses({ ...payment, amount: 90 }, 'bad signature');
chain.submit(payment);
refuses(payment, 'transaction already used or out of order');
refuses(tx(alice, 'send', bob.address, 61), 'not enough funds');
refuses(tx(alice, 'send', bob.address, -5), 'amount must be a positive whole number');
refuses(tx(bob, 'freeze', alice.address), 'only the issuer can freeze');

chain.submit(tx(issuer, 'freeze', bob.address));
refuses(tx(bob, 'send', alice.address, 40), 'wallet is frozen');
assert.strictEqual(chain.balance(bob.address), 40);

assert.strictEqual(replay(genesis, chain.blocks).balance(bob.address), 40);
assert.throws(() => replay(genesis, [chain.blocks[1], chain.blocks[0]]), { message: 'history was altered' });

const round = play({ log: () => {} });
assert.ok(round.cashed + round.frozen <= RULES.loot);
replay(round.genesis, round.chain.blocks);

console.log('range ok');
