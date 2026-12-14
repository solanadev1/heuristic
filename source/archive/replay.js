// A round from the range, acted out in the war room. It has the same shape as the world
// in sim.js, so the city, the rooms and the chat draw it without knowing the difference.
const Replay = (() => {
  const { money, CREW, STAFF, trailOf } = typeof Sim !== 'undefined' ? Sim : require('./sim.js');
  const PLAY = ['1 TAKE THE KEY', '2 MOVE THE MONEY', '3 CASH IT OUT', '4 WALK AWAY'];
  const MAP = [[18, 25, 'US'], [56, 44, 'VAULT'], [100, 26, 'WALLETS'], [140, 40, 'EXIT']];
  const TOKEN = 'tUSD';

  function create(round) {
    const { rules, events } = round;
    const name = a => a === round.vault ? 'VAULT' : a === round.exit ? 'CASHOUT' : a.slice(0, 8);

    // ---------- the money, as far as the round has got ----------
    const balances = new Map([['VAULT', rules.loot]]), ice = new Set();
    const balance = who => balances.get(who) || 0;
    const chain = {
      history: [], blocks: [],
      balance: (who, token) => token === TOKEN ? balance(who) : 0,
      supply: token => token === TOKEN ? rules.loot : 0,
      isFrozen: who => ice.has(who),
    };
    const cashed = () => balance('CASHOUT');
    const frozen = () => [...ice].reduce((sum, who) => sum + balance(who), 0);
    const loose = () => rules.loot - cashed() - frozen();

    const job = {
      token: TOKEN, amount: rules.loot, plan: { vpn: null, swap: false, split: 1, wash: 0 }, bait: null,
      bags: [], links: new Map([['VAULT', { from: null, depth: 0, via: 'seen' }]]), watch: new Set(),
      stage: 0, node: 1, stolen: true, alerted: false, baited: false, recovered: 0, lost: 0,
      line: { desk: 'tether', state: 'LINE OPEN', since: 0 },
    };
    const w = {
      replay: true, t: 0, round: 0, phase: 'STOLEN', chain, job,
      feed: [], runners: [], flows: [], desks: {}, crew: {},
      score: { recovered: 0, lost: 0, red: 0, blue: 0 },
      books: {
        red: { notes: ['OUR PLAYBOOK IS range/red.js'] },
        blue: { notes: ['OUR PLAYBOOK IS range/blue.js'], watchSwap: false },
      },
    };
    for (const team of ['red', 'blue']) for (const [who, role] of Object.entries(CREW[team]))
      w.crew[who] = { name: who, team, role, place: 'home', from: 'home', since: -10, say: null, away: false, doing: 'waiting' };

    // ---------- the same small verbs as sim.js ----------
    const log = (team, who, text) => { w.feed.push({ t: w.t, team, who, text }); if (w.feed.length > 80) w.feed.shift(); };
    const say = (who, text) => {
      w.crew[who].say = { text, until: w.t + 3.6 };
      log(w.crew[who].team, who, text);
    };
    const doing = (who, text) => { w.crew[who].doing = text; };
    const go = (who, place) => {
      const a = w.crew[who];
      if (a.place !== place) Object.assign(a, { from: a.place, place, since: w.t });
    };
    const trip = (who, from, to, seconds, carry = false) => {
      w.crew[who].away = true;
      w.runners.push({ who, team: w.crew[who].team, from, to, t0: w.t, seconds, carry });
    };
    const home = who => { w.crew[who].away = false; go(who, 'home'); };
    const flow = (from, to, team, amount) => w.flows.push({ from, to, team, amount, t0: w.t, seconds: 2.2 });

    function record(hash, from, to, amount, memo) {
      chain.history.push({ from, to, token: TOKEN, amount, memo });
      chain.blocks.push({ height: chain.blocks.length + 1, hash: hash.slice(0, 8) });
      job.bags = [...balances].filter(([, held]) => held > 0).map(([wallet, held]) =>
        ({ wallet, token: TOKEN, amount: held, state: wallet === 'CASHOUT' ? 'gone' : ice.has(wallet) ? 'frozen' : 'held' }));
      w.score.lost = job.lost = cashed();
      w.score.recovered = frozen();
    }

    function send(from, to, amount, hash) {
      balances.set(from, balance(from) - amount);
      balances.set(to, balance(to) + amount);
      record(hash, from, to, amount, 'send');
      if (to === 'CASHOUT' || !job.links.has(from) || job.links.has(to)) return;
      job.links.set(to, { from, depth: job.links.get(from).depth + 1, via: 'seen' });
      say('HOUND', `NEW WALLET ${to}`);
    }

    // ---------- the script: every event becomes a few timed moves ----------
    const queue = [], at = (time, move) => queue.push([time, move]);
    const calls = [];   // requests the issuer is looking at, oldest first
    const waiting = []; // the same ones while the script is written, so each learns when it is answered
    const showCall = () => { if (calls[0]) w.desks.tether = calls[0]; else delete w.desks.tether; };

    // red moves first. Each returns [seconds until the money has moved, seconds until red is done]
    const RED = {
      send(t, event) {
        const from = name(event.from), to = name(event.to), { amount, hash } = event;
        if (to === 'CASHOUT') {
          at(t, () => { w.phase = 'CASH OUT'; job.stage = 2; job.node = 3; doing('MULE', 'cashing out'); go('MULE', 'door'); });
          at(t + 2.5, () => trip('MULE', 'redHQ', 'coinbase', 1.8, true));
          at(t + 4.3, () => {
            send(from, to, amount, hash);
            flow(from === 'VAULT' ? 'vault' : 'redHQ', 'coinbase', 'red', amount);
            say('MULE', `CASHED OUT ${money(amount)}`);
            trip('MULE', 'coinbase', 'redHQ', 1.8);
          });
          at(t + 6.1, () => home('MULE'));
          return [4.3, 6.5];
        }
        at(t, () => { w.phase = 'MOVE'; job.stage = 1; job.node = 2; doing('SPLINTER', 'moving the money'); go('SPLINTER', 'vault'); });
        at(t + 2.5, () => {
          say('SPLINTER', `${money(amount)} TO ${to}`);
          if (from === 'VAULT') flow('vault', 'redHQ', 'red', amount);
          send(from, to, amount, hash);
        });
        at(t + 4.5, () => home('SPLINTER'));
        return [2.5, 5];
      },
      wait(t) {
        at(t, () => { w.phase = 'WAITING'; say('VIPER', 'WE SIT TIGHT.'); });
        return [1.5, 2.5];
      },
      rejected(t, event) {
        at(t, () => say('MULE', `REJECTED: ${event.why.slice(0, 32).toUpperCase()}`));
        return [2, 3];
      },
    };

    // then the issuer and blue. Each returns how long it takes
    const BLUE = {
      freeze(t, event) {
        const wallet = name(event.address), call = waiting.shift();
        if (call) call.due = t;
        at(t, () => {
          calls.shift();
          showCall();
          ice.add(wallet);
          const amount = balance(wallet);
          record(event.hash, 'ISSUER', wallet, amount, 'FREEZE');
          Object.assign(job.line, { state: amount ? 'FROZEN' : 'LINE OPEN', since: w.t });
          log('blue', STAFF.tether[0], `WALLET ${wallet} IS FROZEN`);
          say('DIAL', amount ? `FROZEN! ${money(amount)}` : 'TOO LATE. IT MOVED.');
        });
        at(t + 2, () => { if (!calls.length) home('DIAL'); });
        return 2.5;
      },
      request(t, event) {
        const wallet = name(event.address), call = { state: 'review', who: STAFF.tether[0], due: t + 12 };
        waiting.push(call);
        at(t, () => { w.phase = 'TRACE'; doing('HOUND', 'following the money'); go('HOUND', 'console'); say('HOUND', `MONEY IS AT ${wallet}`); });
        at(t + 1, () => {
          doing('DIAL', 'on the phone with TETHER');
          go('DIAL', 'phone');
          say('DIAL', 'CALLING TETHER...');
          Object.assign(job.line, { state: 'ON HOLD', since: w.t });
          calls.push(Object.assign(call, { t0: w.t, seconds: Math.max(1, call.due - t - 1) }));
          showCall();
        });
        return 3.5;
      },
      denied(t, event) {
        at(t, () => say('DIAL', `TETHER SAYS ${name(event.address)} IS CLEAN`));
        return 2.5;
      },
    };

    at(0, () => { go('VIPER', 'board'); doing('VIPER', 'counting the loot'); say('VIPER', `WE HOLD THE VAULT KEY. ${money(rules.loot)}`); });
    at(3, () => {
      job.alerted = true;
      go('WARDEN', 'wall'); doing('WARDEN', 'watching the trail'); go('HOUND', 'console');
      say('WARDEN', 'RED HAS THE KEY. WATCH IT.');
    });
    let clock = 6;
    const turns = events.reduce((last, e) => Math.max(last, e.turn), 0);
    for (let turn = 1; turn <= turns; turn++) {
      const start = clock;
      at(start, () => { w.round = turn; });
      let next = start, redDone = start;
      for (const event of events.filter(e => e.turn === turn)) {
        if (RED[event.type]) {
          const [moved, done] = RED[event.type](start, event);
          next = start + moved + 0.5;
          redDone = start + done;
        } else next += BLUE[event.type](next, event);
      }
      clock = Math.max(next + 1, redDone);
    }
    at(clock, () => {
      const winner = cashed() > frozen() ? 'red' : frozen() > cashed() ? 'blue' : null;
      w.phase = 'OVER';
      job.stage = 3;
      if (winner) w.score[winner]++;
      calls.length = 0;
      showCall();
      for (const who of Object.keys(w.crew)) { home(who); doing(who, 'the round is over'); }
      say('WARDEN', `${money(frozen())} FROZEN. ${money(cashed())} GONE.`);
      say('VIPER', winner === 'red' ? 'TOO EASY.' : 'NEXT ROUND WE CHANGE THE PLAY.');
    });
    queue.sort((a, b) => a[0] - b[0]);

    w.tick = dt => {
      w.t += dt;
      while (queue.length && queue[0][0] <= w.t) queue.shift()[1]();
      w.runners = w.runners.filter(r => w.t < r.t0 + r.seconds);
      w.flows = w.flows.filter(f => w.t < f.t0 + f.seconds + 3);
    };

    w.order = team => [team === 'red' ? 'VIPER' : 'WARDEN', `This is a replay. Change range/${team}.js and run watch again.`];

    w.view = () => {
      const share = Math.round(100 * frozen() / rules.loot), bags = job.bags.filter(b => b.state === 'held').length;
      const held = Math.floor(w.t - job.line.since);
      return {
        unit: 'TURN', job: w.round, step: job.stage, plan: PLAY, target: 'THE VAULT', node: job.node, map: MAP,
        desk: 'TETHER', holdState: job.line.state, hold: calls.length ? `00:${String(held % 60).padStart(2, '0')}` : '00:00', beat: w.t * 6,
        meter: 'FROZEN', evidence: share, threshold: 100, trail: trailOf(job.links, chain.isFrozen),
        stats: {
          red: [
            ['IN THE BAG', money(loose()), `${bags} WALLET${bags === 1 ? '' : 'S'}`], ['FROZEN ON US', money(frozen()), 'BY TETHER'],
            ['CASH LIMIT', money(rules.cashLimit), 'PER TURN'], ['CASHED OUT', money(cashed()), 'GONE FOR GOOD'],
          ],
          blue: [
            ['ON THE TRAIL', String(job.links.size), 'WALLETS'], ['REQUESTS', String(calls.length), 'WAITING'],
            ['FROZEN', money(frozen()), 'SO FAR'], ['LOSSES', money(cashed()), w.phase === 'OVER' ? 'FINAL' : 'STILL MOVING'],
          ],
        },
      };
    };
    w.atRisk = loose;

    // ---------- what the page says around the city ----------
    w.labels = { night: 'TURN', recovered: 'FROZEN' };
    w.note = 'REPLAY OF A RANGE ROUND. YOUR BOTS, NO AI MODEL.';
    w.hello = { red: 'This is your red.js, acted out. Say help.', blue: 'This is your blue.js, acted out. Say help.' };
    w.quick = { red: ['status', 'where is the money?', 'playbook', 'score'], blue: ['status', 'where is the money?', 'playbook', 'score'] };
    w.plates = { coinbase: 'THE EXIT' };
    const absent = (title, blurb) => ({ title, blurb, facts: () => ['Not in the range yet'] });
    w.cards = {
      circle: absent('CIRCLE', 'The range has one token so far, so this desk is dark.'),
      mixer: absent('THE MIXER', 'A pool that hides whose money is whose.'),
      swap: absent('SWAP STALL', 'Trades into a coin nobody can freeze.'),
      vpnFree: absent('FREE VPN', 'A VPN stall in the alley.'),
      vpnGhost: absent('GHOST VPN', 'A VPN stall in the alley.'),
      coinbase: {
        title: 'THE EXIT', blurb: 'Money that gets here is gone.',
        facts: () => [`${money(cashed())} cashed out`, `At most ${money(rules.cashLimit)} a turn`],
      },
    };

    w.tick(0);
    return w;
  }

  return { create };
})();
if (typeof module !== 'undefined') module.exports = Replay;
