// The night's game. Red drains the vault and tries to cash out. Blue reads the chain, sets
// bait and talks the companies into stopping them. Pure logic: no drawing, seeded dice.
const Sim = (() => {
  const ledger = typeof Chain !== 'undefined' ? Chain : require('./chain.js');

  const CREW = {
    red: { VIPER: 'picks the mark', SPLINTER: 'splits the loot', GHOST: 'hides the trail', MULE: 'carries the bag' },
    blue: { WARDEN: 'calls the shots', HOUND: 'follows the money', DIAL: 'calls the companies', SPIDER: 'sets the honeypot' },
  };
  // made-up staff
  const STAFF = { tether: ['MARA', 'THEO'], circle: ['PRIYA', 'JON'], coinbase: ['DEE', 'SAM'] };
  const DESK = { tUSD: 'tether', cUSD: 'circle' };
  // how much evidence each company wants before it acts
  const BAR = { tether: 70, circle: 70, coinbase: 50 };
  const VPN = { free: { place: 'vpnFree', name: 'FREE' }, ghost: { place: 'vpnGhost', name: 'GHOST' } };
  const otherVpn = v => v === 'free' ? 'ghost' : 'free';
  const money = n => '$' + (n >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : n >= 1000 ? Math.round(n / 1000) + 'K' : Math.round(n));
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const total = list => list.reduce((sum, b) => sum + b.amount, 0);

  const dice = seed => () => {
    seed = seed + 0x6d2b79f5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };

  // Red's brain: follow the playbook, and now and then try something blue has not seen.
  // This is the seam where a language model could replace the dice.
  function redPlan(book, rng) {
    const plan = { vpn: book.vpn, swap: book.swap, split: book.split, wash: book.wash, idea: null };
    if (rng() < 0.3) {
      const ideas = [
        ['TRY THE OTHER VPN', () => { plan.vpn = otherVpn(book.vpn); }],
        [book.swap ? 'SKIP THE SWAP' : 'SWAP IT TO HRC', () => { plan.swap = !book.swap; }],
        ['SPLIT IT EIGHT WAYS', () => { plan.split = 8; }],
        ['NO VPN. JUST RUN', () => { plan.vpn = null; }],
        ['WASH IT THREE TIMES', () => { plan.wash = 3; }],
      ];
      const [idea, apply] = ideas[rng() * ideas.length | 0];
      plan.idea = idea;
      apply();
    }
    return plan;
  }

  // the evidence board as the wall screen draws it: one column per hop from the first wallet
  function trailOf(links, isFrozen) {
    const rows = [...links], index = new Map(rows.map(([addr], n) => [addr, n]));
    const depth = l => Math.min(l.depth, 4);
    return rows.map(([addr, l]) => {
      const col = rows.filter(([, other]) => depth(other) === depth(l)), n = col.findIndex(([a]) => a === addr);
      return { x: 18 + depth(l) * 31, y: 8 + 44 * (n + 0.5) / col.length, from: l.from ? index.get(l.from) : null, state: isFrozen(addr) ? 'frozen' : l.via };
    });
  }

  function create(seed = 7) {
    const rng = dice(seed), chain = ledger.create(), tasks = [];
    const w = {
      t: 0, round: 0, phase: 'RECON', chain, job: null,
      feed: [], runners: [], flows: [], desks: {}, crew: {},
      score: { recovered: 0, lost: 0, red: 0, blue: 0 },
      books: {
        red: { vpn: 'free', swap: false, split: 4, wash: 1, notes: [] },
        blue: { bait: 'free', alarm: 6, hop: 2.8, watchSwap: false, dialAt: 66, notes: [] },
      },
    };
    for (const team of ['red', 'blue']) for (const [name, role] of Object.entries(CREW[team]))
      w.crew[name] = { name, team, role, place: 'home', from: 'home', since: -10, say: null, away: false, doing: 'waiting for the night to start' };

    // ---------- small verbs ----------
    const spawn = gen => { const task = { gen, wake: w.t, done: false }; tasks.push(task); return task; };
    const log = (team, who, text) => { w.feed.push({ t: w.t, team, who, text }); if (w.feed.length > 80) w.feed.shift(); };
    const say = (who, text) => {
      const a = w.crew[who];
      a.say = { text, until: w.t + 3.6 };
      log(a.team, who, text);
    };
    const doing = (who, text) => { w.crew[who].doing = text; };
    // walk to a spot inside the room
    const go = (who, place) => {
      const a = w.crew[who];
      if (a.place !== place) Object.assign(a, { from: a.place, place, since: w.t });
      return 2.5;
    };
    // leave the building and cross the city
    const trip = (who, from, to, seconds, carry = false) => {
      const a = w.crew[who];
      a.away = true;
      w.runners.push({ who, team: a.team, from, to, t0: w.t, seconds, carry });
      return seconds;
    };
    const home = who => { w.crew[who].away = false; go(who, 'home'); };
    const flow = (from, to, team, amount) => w.flows.push({ from, to, team, amount, t0: w.t, seconds: 2.2 });
    const wallet = () => '0x' + Array.from({ length: 4 }, () => '0123456789abcdef'[rng() * 16 | 0]).join('');
    const held = job => job.bags.filter(b => b.state === 'held');
    const live = job => job.bags.filter(b => b.state === 'held' || b.state === 'mixing');

    // ---------- the evidence board ----------
    const link = (job, addr, from, via = 'seen') => {
      if (job.links.has(addr)) return;
      job.links.set(addr, { from, depth: from && job.links.has(from) ? job.links.get(from).depth + 1 : 0, via });
    };
    const prove = (job, points) => { job.evidence = Math.min(99, job.evidence + points); };

    function returnToVault(job, bag, by) {
      bag.state = 'returned';
      job.recovered += bag.amount;
      w.score.recovered += bag.amount;
      flow(by, 'vault', 'blue', bag.amount);
    }

    // ---------- red ----------
    function* heist(job) {
      const { plan } = job;
      w.phase = 'RECON';
      doing('VIPER', 'sizing up the vault'); go('VIPER', 'board');
      yield 2.5;
      say('VIPER', `THE VAULT HOLDS ${money(job.amount)} ${job.token}`);
      yield 2.8;
      if (plan.idea) { say('VIPER', `NEW IDEA: ${plan.idea}`); yield 2.8; }
      say('SPLINTER', `${plan.split} WALLETS. ${plan.swap ? 'THEN SWAP.' : 'THEN MIX.'}`);
      yield 2.5;

      w.phase = 'STRIKE';
      home('VIPER');
      say('MULE', 'GOING IN'); doing('MULE', 'walking to the vault');
      yield go('MULE', 'door');
      yield trip('MULE', 'redHQ', 'vault', 6);
      job.first = wallet();
      chain.send('VAULT', job.first, job.token, job.amount, 'drain');
      job.stolen = true;
      job.bags = [{ wallet: job.first, token: job.token, amount: job.amount, state: 'held' }];
      flow('vault', 'redHQ', 'red', job.amount);
      log('red', 'MULE', `DRAINED ${money(job.amount)} FROM THE VAULT`);
      doing('MULE', 'bringing the bag home');
      yield trip('MULE', 'vault', 'redHQ', 6, true);
      home('MULE');

      w.phase = 'SPLIT';
      job.stage = 1; job.node = 1;
      doing('SPLINTER', 'splitting the loot'); go('SPLINTER', 'vault');
      yield 3;
      for (const bag of held(job).slice()) {
        const share = Math.floor(bag.amount / plan.split), parts = [];
        for (let i = 0; i < plan.split; i++) {
          const amount = i ? share : bag.amount - share * (plan.split - 1), to = wallet();
          if (chain.send(bag.wallet, to, bag.token, amount, 'split')) parts.push({ wallet: to, token: bag.token, amount, state: 'held' });
        }
        if (parts.length) job.bags.splice(job.bags.indexOf(bag), 1, ...parts);
      }
      say('SPLINTER', `SPLIT X${job.bags.length}. GOOD LUCK, HOUND.`);
      yield 3;
      home('SPLINTER');
      while (w.t < job.layLowUntil) yield 0.5;

      job.stage = 2; job.node = 2;
      if (plan.vpn && live(job).length) {
        w.phase = 'VPN';
        const vpn = plan.vpn;
        doing('GHOST', `walking to the ${VPN[plan.vpn].name} VPN`);
        yield go('GHOST', 'door');
        yield trip('GHOST', 'redHQ', VPN[vpn].place, 5);
        job.vpnUsed = vpn;
        log('red', 'GHOST', `LOGGED IN ON THE ${VPN[vpn].name} VPN`);
        if (vpn === job.bait) {
          job.baited = true;
          for (const bag of live(job)) link(job, bag.wallet, job.first, 'seen');
          prove(job, 30);
          say('SPIDER', 'HE TOOK THE BAIT!');
        }
        yield trip('GHOST', VPN[vpn].place, 'redHQ', 5);
        home('GHOST');
      }

      if (plan.swap && held(job).length) {
        w.phase = 'SWAP';
        doing('SPLINTER', 'swapping in the alley');
        yield go('SPLINTER', 'door');
        yield trip('SPLINTER', 'redHQ', 'swap', 5, true);
        for (const bag of held(job)) {
          if (!chain.send(bag.wallet, 'SWAP', bag.token, bag.amount, 'swap')) continue;
          const to = wallet(), out = Math.round(bag.amount * 0.92);
          chain.mint(to, 'HRC', out, 'swap out');
          job.swaps.push({ from: bag.wallet, to });
          job.fees += bag.amount - out;
          Object.assign(bag, { wallet: to, token: 'HRC', amount: out });
        }
        job.swapped = true;
        say('SPLINTER', 'IT IS HRC NOW. NOBODY CAN FREEZE IT.');
        yield trip('SPLINTER', 'swap', 'redHQ', 5, true);
        home('SPLINTER');
      }

      job.stage = 3; job.node = 3;
      if (plan.wash > 0 && held(job).length) {
        w.phase = 'MIXER';
        doing('GHOST', 'feeding the mixer'); go('GHOST', 'door');
        yield trip('GHOST', 'redHQ', 'mixer', 6, true);
        for (let turn = 0; turn < plan.wash; turn++) {
          const inside = held(job);
          for (const bag of inside) if (chain.send(bag.wallet, 'MIXER', bag.token, bag.amount, 'deposit')) {
            bag.from = bag.wallet; bag.state = 'mixing';
          }
          flow('redHQ', 'mixer', 'red', total(inside));
          say('GHOST', `ROUND ${turn + 1} OF THE MIXER`);
          yield 5;
          for (const bag of job.bags.filter(b => b.state === 'mixing')) {
            const to = wallet();
            chain.send('MIXER', to, bag.token, bag.amount, 'withdraw');
            job.washes.push({ from: bag.from, to });
            Object.assign(bag, { wallet: to, state: 'held' });
          }
          yield 2;
        }
        yield trip('GHOST', 'mixer', 'redHQ', 6);
        home('GHOST');
      }

      job.stage = 4; job.node = 4;
      if (held(job).length) {
        w.phase = 'CASH OUT';
        doing('MULE', 'cashing out at Coinbase');
        yield go('MULE', 'door');
        yield trip('MULE', 'redHQ', 'coinbase', 7, true);
        for (const bag of held(job)) {
          const deposit = 'CB-' + wallet().slice(2);
          if (!chain.send(bag.wallet, deposit, bag.token, bag.amount, 'deposit')) continue;
          flow('redHQ', 'coinbase', 'red', bag.amount);
          w.desks.coinbase = w.desks.coinbase || { state: 'review', who: STAFF.coinbase[0], t0: w.t, seconds: 1.6 };
          yield 1.6;
          if (job.watch.has(bag.wallet)) {
            chain.send(deposit, 'VAULT', bag.token, bag.amount, 'returned');
            returnToVault(job, bag, 'coinbase');
            job.blocked++;
            log('blue', 'DEE', `BLOCKED ${money(bag.amount)}. SENDING IT BACK.`);
          } else {
            chain.send(deposit, 'CASHOUT', bag.token, bag.amount, 'cash out');
            bag.state = 'gone';
            job.lost += bag.amount;
            w.score.lost += bag.amount;
            log('red', 'MULE', `CASHED OUT ${money(bag.amount)}`);
          }
        }
        if (w.desks.coinbase && w.desks.coinbase.state === 'review' && w.desks.coinbase.seconds < 2) delete w.desks.coinbase;
        say('MULE', job.blocked ? 'THEY KNEW! ABORT!' : 'CLEAN. COMING HOME.');
        yield trip('MULE', 'coinbase', 'redHQ', 7);
        home('MULE');
      }
      job.redDone = true;
    }

    // ---------- blue ----------
    function* hunt(job) {
      const book = w.books.blue;
      doing('SPIDER', `baiting the ${VPN[job.bait].name} VPN`); go('SPIDER', 'honey');
      say('SPIDER', `HONEYPOT ON THE ${VPN[job.bait].name} VPN`);
      yield 3;
      home('SPIDER');
      while (!job.stolen) yield 0.5;
      yield book.alarm;
      job.alerted = true;
      link(job, job.first, null);
      prove(job, 30);
      say('WARDEN', `VAULT IS BLEEDING ${money(job.amount)}. MOVE.`);
      doing('WARDEN', 'watching the trail'); go('WARDEN', 'wall');
      doing('HOUND', 'following the money'); go('HOUND', 'console');
      spawn(trace(job));
      job.phone = spawn(phone(job));
    }

    // one hop at a time, from nothing but what is on the chain
    function* trace(job) {
      const book = w.books.blue;
      while (!job.redDone) {
        yield book.hop * (job.rush ? 0.5 : 1);
        const known = new Set(job.links.keys());
        let fresh = 0;
        for (const tx of chain.history.slice(job.start)) {
          if (!known.has(tx.from) || !tx.to.startsWith('0x') || job.links.has(tx.to)) continue;
          link(job, tx.to, tx.from); prove(job, 4); fresh++;
        }
        // a pool hides who got what, so these are guesses, each made once
        for (const [list, odds, via] of [[job.swaps, book.watchSwap ? 0.85 : 0.35, 'seen'], [job.washes, 0.4, 'mixer']]) {
          for (const pair of list) {
            if (pair.judged || !known.has(pair.from)) continue;
            pair.judged = true;
            if (rng() < odds) {
              link(job, pair.to, pair.from, via); prove(job, 7); fresh++;
              say('HOUND', `${55 + (rng() * 35 | 0)}% SURE ${pair.to} IS OURS`);
            }
          }
        }
        if (fresh) log('blue', 'HOUND', `${fresh} NEW WALLET${fresh > 1 ? 'S' : ''} ON THE BOARD`);
      }
    }

    function* phone(job) {
      while (!job.redDone) {
        yield 0.5;
        const freezable = held(job).filter(b => ledger.ISSUER[b.token] && job.links.has(b.wallet));
        if (freezable.length && (job.evidence >= job.dialAt || job.callNow)) yield* ring(job, DESK[job.token]);
        else if (!job.reported && job.evidence >= BAR.coinbase && (!freezable.length || job.callNow)) yield* ring(job, 'coinbase');
      }
    }

    function* ring(job, desk) {
      const staff = STAFF[desk][rng() * 2 | 0], company = desk.toUpperCase();
      job.callNow = false;
      job.line = { desk, state: 'ON HOLD', since: w.t };
      doing('DIAL', `on the phone with ${company}`);
      yield go('DIAL', 'phone');
      say('DIAL', `CALLING ${company}...`);
      yield 2.5;
      const seconds = 5 + rng() * 7;
      w.desks[desk] = { state: 'review', who: staff, t0: w.t, seconds };
      log('blue', staff, `${company} HERE. CHECKING IT.`);
      yield seconds;
      delete w.desks[desk];
      if (job.evidence < BAR[desk]) {
        say('DIAL', `${staff} SAYS BRING MORE (${job.evidence}%)`);
        job.dialAt = BAR[desk];
        job.line.state = 'LINE OPEN';
        home('DIAL');
        yield 5;
        return;
      }
      if (desk === 'coinbase') {
        job.reported = true;
        for (const addr of job.links.keys()) job.watch.add(addr);
        job.line.state = 'LINE OPEN';
        say('DIAL', 'COINBASE IS WATCHING THOSE WALLETS');
      } else {
        const caught = held(job).filter(b => b.token === job.token && job.links.has(b.wallet) && chain.freeze(b.wallet, b.token));
        for (const bag of caught) bag.state = 'frozen';
        job.line.state = caught.length ? 'FROZEN' : 'LINE OPEN';
        say('DIAL', caught.length ? `FROZEN! ${money(total(caught))}` : 'TOO LATE. IT MOVED.');
        yield 2.5;
        for (const bag of caught) {
          chain.seize(bag.wallet, 'VAULT', bag.token);
          returnToVault(job, bag, desk);
          job.seized++;
        }
      }
      home('DIAL');
      yield 3;
    }

    // ---------- lessons ----------
    function learn(team, note) {
      const notes = w.books[team].notes;
      if (notes[0] === note) return;
      notes.unshift(note);
      notes.length = Math.min(notes.length, 6);
    }

    function* debrief(job) {
      const red = w.books.red, blue = w.books.blue, redWon = job.lost > job.recovered;
      w.phase = 'DEBRIEF';
      w.score[redWon ? 'red' : 'blue']++;
      job.lesson = {};

      if (job.baited) { red.vpn = otherVpn(job.vpnUsed); learn('red', `THE ${VPN[job.vpnUsed].name} VPN IS A TRAP`); }
      if (redWon && job.plan.idea) {
        Object.assign(red, { vpn: job.plan.vpn || red.vpn, swap: job.plan.swap, split: clamp(job.plan.split, 3, 8), wash: job.plan.wash });
        learn('red', `IT WORKED: ${job.plan.idea}`);
      }
      if (!redWon) {
        if (job.seized) { red.swap = true; learn('red', 'SWAP BEFORE THEY PICK UP'); }
        else if (job.blocked) { red.wash = clamp(red.wash + 1, 1, 3); learn('red', 'WASH IT LONGER'); }
        red.split = clamp(red.split + 1, 3, 8);
      }

      if (redWon) {
        blue.alarm = clamp(blue.alarm - 1.5, 2, 7);
        blue.hop = clamp(blue.hop - 0.4, 1.4, 3.2);
        blue.dialAt = clamp(blue.dialAt - 4, 50, 80);
        learn('blue', 'WAKE UP FASTER');
        if (!job.baited && job.vpnUsed) { blue.bait = job.vpnUsed; learn('blue', `MOVE THE BAIT TO ${VPN[job.vpnUsed].name}`); }
        if (job.swapped && !blue.watchSwap) { blue.watchSwap = true; learn('blue', 'WATCH THE SWAP STALL'); }
      } else {
        // winning makes them sloppy
        blue.alarm = clamp(blue.alarm + 1, 2, 7);
        blue.hop = clamp(blue.hop + 0.3, 1.4, 3.2);
        if (rng() < 0.35) blue.watchSwap = false;
      }

      say('WARDEN', redWon ? `WE LOST ${money(job.lost)}. NEVER AGAIN.` : `${money(job.recovered)} BACK HOME.`);
      yield 2.5;
      say('VIPER', redWon ? `${money(job.lost)} CLEAN. TOO EASY.` : 'THEY GOT LUCKY. NEW PLAN.');
      yield 5.5;
    }

    // ---------- the night ----------
    function newJob() {
      const token = rng() < 0.5 ? 'tUSD' : 'cUSD', amount = Math.round(200 + rng() * 400) * 1000;
      w.round++;
      chain.mint('VAULT', token, amount, 'deposits');
      for (const a of Object.values(w.crew)) { a.doing = a.team === 'red' ? 'waiting on the plan' : 'watching the vault'; home(a.name); }
      w.desks = {};
      return w.job = {
        token, amount, plan: redPlan(w.books.red, rng), bait: w.books.blue.bait, dialAt: w.books.blue.dialAt,
        bags: [], links: new Map(), watch: new Set(), swaps: [], washes: [], start: chain.history.length,
        stage: 0, node: 0, evidence: 0, recovered: 0, lost: 0, fees: 0, blocked: 0, seized: 0, layLowUntil: 0,
        line: { desk: DESK[token], state: 'LINE OPEN', since: 0 },
      };
    }

    function* night() {
      for (;;) {
        const job = newJob(), red = spawn(heist(job)), blue = spawn(hunt(job));
        while (!red.done || !blue.done || (job.phone && !job.phone.done)) yield 0.5;
        yield* debrief(job);
      }
    }
    spawn(night());

    let nextSeal = 2;
    w.tick = dt => {
      w.t += dt;
      for (let i = 0; i < tasks.length; i++) {
        const task = tasks[i];
        if (task.done || task.wake > w.t) continue;
        const step = task.gen.next();
        if (step.done) task.done = true; else task.wake = w.t + step.value;
      }
      for (let i = tasks.length - 1; i >= 0; i--) if (tasks[i].done) tasks.splice(i, 1);
      if (w.t >= nextSeal) { chain.seal(w.t); nextSeal = w.t + 2; }
      w.runners = w.runners.filter(r => w.t < r.t0 + r.seconds);
      w.flows = w.flows.filter(f => w.t < f.t0 + f.seconds + 3);
    };

    // orders from the chat box. Returns [who answers, what they say].
    w.order = (team, verb, arg) => {
      const job = w.job, moving = job.bags.length && live(job).length;
      if (team === 'blue') {
        if (verb === 'freeze') {
          if (!job.alerted) return ['DIAL', 'Nothing to freeze yet. As far as we know the vault is fine.'];
          if (w.desks.tether || w.desks.circle) return ['DIAL', 'Already on the line. Hold on.'];
          if (!moving) return ['DIAL', 'There is nothing left out there to freeze.'];
          job.callNow = true;
          return ['DIAL', job.swapped ? 'Nobody can freeze HRC. I will push Coinbase to block the cash-out.' : `Dialing now. We have ${job.evidence}% and they want 70.`];
        }
        if (verb === 'bait') {
          w.books.blue.bait = arg;
          if (job.vpnUsed) return ['SPIDER', `They are already logged in. The ${arg} VPN is armed for next job.`];
          job.bait = arg;
          return ['SPIDER', `Moving the honeypot to the ${arg} VPN.`];
        }
        job.rush = true;
        return ['HOUND', 'Eyes on. Following twice as fast for this job.'];
      }
      if (verb === 'vpn') {
        if (job.stage > 1) return ['GHOST', 'Too late for that. Next job.'];
        job.plan.vpn = arg;
        return ['GHOST', arg ? `Copy. Going through the ${arg} VPN.` : 'No VPN. Your funeral.'];
      }
      if (verb === 'swap') {
        if (job.stage > 2 || job.swapped || w.phase === 'SWAP') return ['SPLINTER', 'Too late to change the swap.'];
        job.plan.swap = arg;
        return ['SPLINTER', arg ? 'We swap to HRC. Nobody can freeze that.' : 'No swap. We keep it stable.'];
      }
      if (verb === 'mixer') {
        if (job.stage > 2) return ['GHOST', 'The mixer is behind us.'];
        job.plan.wash = arg;
        return ['GHOST', arg ? `${arg} trip${arg > 1 ? 's' : ''} through the mixer.` : 'Skipping the mixer. Risky.'];
      }
      if (job.stage > 1) return ['VIPER', 'Already moving. No sitting still now.'];
      job.layLowUntil = w.t + 14;
      return ['VIPER', 'Lights off. We wait.'];
    };

    // what the wall screens in each room show
    w.view = () => {
      const job = w.job, out = job.bags.length ? total(live(job)) : 0, e = job.evidence;
      const trail = trailOf(job.links, addr => chain.isFrozen(addr, job.token));
      const calling = w.crew.DIAL.place === 'phone';
      const held = Math.floor(w.t - job.line.since);
      return {
        job: w.round, step: job.stage, loot: out, split: job.bags.length || job.plan.split,
        heat: e < 30 ? 'COLD' : e < 55 ? 'RISING' : e < 75 ? 'HOT' : 'BURNING', heatNote: job.alerted ? 'BLUE IS AWAKE' : 'NOBODY KNOWS',
        target: 'THE VAULT', node: job.node, next: ['VAULT', 'VPN', 'SWAP', 'MIXER', 'CB'][Math.min(job.stage + 1, 4)], nextNote: job.plan.vpn ? `VIA ${VPN[job.plan.vpn].name}` : 'NO VPN',
        mixed: `${job.washes.length}/${job.plan.wash * (job.bags.length || job.plan.split)}`,
        evidence: e, threshold: 70, honey: job.baited ? 'SPRUNG' : 'ARMED', desk: job.line.desk.toUpperCase(),
        holdState: job.line.state, hold: calling ? `00:${String(held % 60).padStart(2, '0')}` : '00:00', beat: w.t * 6,
        recovered: w.score.recovered, losses: w.score.lost, lossNote: job.stolen && out ? 'STILL MOVING' : 'ALL NIGHT', trail,
      };
    };
    w.atRisk = () => w.job && w.job.bags.length ? total(live(w.job)) : 0;
    w.tick(0);
    return w;
  }

  return { create, redPlan, trailOf, money, CREW, STAFF, VPN };
})();
if (typeof module !== 'undefined') module.exports = Sim;
