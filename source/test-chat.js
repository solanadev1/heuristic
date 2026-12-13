const assert = require('assert'), Sim = require('./sim.js'), Chat = require('./chat.js');

const lines = {
  red: ['status', 'where is the money?', 'use ghost vpn', 'no vpn', 'swap to hrc', 'no swap', 'skip the mixer', 'wash it twice', 'lay low', 'playbook', 'ghost what are you doing?', 'score', 'who are you', 'help', 'hi', 'banana'],
  blue: ['status', 'where is the money?', 'freeze it', 'can you freeze it?', 'honeypot ghost', 'where is the honeypot?', 'move the trap', 'trace faster', 'evidence?', 'playbook', 'dial who are you', 'score', 'help', 'banana'],
};
for (const seed of [1, 2, 3]) {
  const w = Sim.create(seed);
  for (let step = 0; step < 3000; step++) {
    w.tick(0.25);
    if (step % 40) continue;
    for (const team of ['red', 'blue']) {
      const say = lines[team][(step / 40) % lines[team].length];
      const r = Chat.reply(w, team, say);
      assert(Sim.CREW[team][r.who], `${say}: ${r.who} is not on ${team}`);
      assert(r.text && !/undefined|NaN|null|object/.test(r.text), `${say}: ${r.text}`);
    }
  }
}
const w = Sim.create(4);
for (const [team, say] of [['red', 'ghost what are you doing?'], ['red', 'who are you'], ['blue', 'where is the honeypot?'], ['blue', 'honeypot ghost'], ['red', 'where is the money?']])
  console.log(`${team} "${say}" ->`, Object.values(Chat.reply(w, team, say)).join(': '));
console.log('chat ok');
