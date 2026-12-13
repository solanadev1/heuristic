// Talking to a team. No model behind it yet: it reads the game and answers in character.
// Swap `reply` for a model call and nothing else has to change.
const Chat = (() => {
  const sim = typeof Sim !== 'undefined' ? Sim : require('./sim.js');
  const BOSS = { red: 'VIPER', blue: 'WARDEN' };
  const total = list => list.reduce((sum, b) => sum + b.amount, 0);
  const mixerTrips = text => /three|3/.test(text) ? 3 : /two|twice|2/.test(text) ? 2 : 1;

  // [team, what you typed, order, argument]. First match wins.
  const ORDERS = [
    ['blue', /freeze|call (tether|circle)|dial|lock it/, 'freeze'],
    ['blue', /(honey ?pot|bait|trap).*\b(ghost|free)\b|\b(ghost|free)\b.*(honey ?pot|bait|trap)/, 'bait', t => /ghost/.test(t) ? 'ghost' : 'free'],
    ['blue', /move (the )?(honey ?pot|bait|trap)/, 'bait', (t, w) => w.job.bait === 'free' ? 'ghost' : 'free'],
    ['blue', /trace|follow|chase|faster|hurry/, 'trace'],
    ['red', /no vpn|skip (the )?vpn|without (a )?vpn/, 'vpn', () => null],
    ['red', /\b(ghost|free) vpn\b|\bvpn (ghost|free)\b|\buse (the )?(ghost|free)\b/, 'vpn', t => /ghost vpn|vpn ghost|use (the )?ghost/.test(t) ? 'ghost' : 'free'],
    ['red', /(no|skip|don'?t|without) (the )?swap/, 'swap', () => false],
    ['red', /\bswap|\bhrc\b/, 'swap', () => true],
    ['red', /(no|skip|don'?t|without) (the )?(mix|wash|tornado)/, 'mixer', () => 0],
    ['red', /\b(mix|wash|tornado)/, 'mixer', mixerTrips],
    ['red', /wait|lay low|hold|stop|chill/, 'wait'],
  ];
  const isQuestion = text => /\?$/.test(text) && !/^(can|could|would|will|please)\b/.test(text) || /^(what|where|why|who|how|is|are|did|do|does)\b/.test(text);

  function moneyReport(w, team) {
    const job = w.job, inState = state => job.bags.filter(b => b.state === state);
    if (team === 'blue') {
      if (!job.alerted) return `Vault looks quiet. ${sim.money(w.chain.balance('VAULT', job.token))} ${job.token} inside, as far as we know.`;
      const out = job.bags.filter(b => b.state === 'held' || b.state === 'mixing');
      const seen = out.filter(b => job.links.has(b.wallet));
      return `We can see ${sim.money(total(seen))} in ${seen.length} wallet${seen.length === 1 ? '' : 's'}. ${sim.money(total(inState('frozen')))} frozen, ${sim.money(job.recovered)} back home, ${sim.money(job.lost)} gone.`;
    }
    if (!job.stolen) return `Still in their vault. ${sim.money(job.amount)} ${job.token} with our name on it.`;
    const out = job.bags.filter(b => b.state === 'held' || b.state === 'mixing');
    return `${sim.money(total(out))} still with us in ${out.length} wallet${out.length === 1 ? '' : 's'}. ${sim.money(job.lost)} cashed out. ${sim.money(job.recovered + total(inState('frozen')))} they took back.`;
  }

  // [what you typed, who usually answers, what they say]
  const QUESTIONS = [
    [/\bhelp\b|what can (i|you)/, null, ({ w, team }) => w.replay ? 'This is a replay. Ask: status, money, playbook, score.' : team === 'blue'
      ? 'Ask: status, money, evidence, playbook, score. Order: freeze it, honeypot ghost, trace faster.'
      : 'Ask: status, money, playbook, score. Order: use ghost vpn, no vpn, swap to HRC, skip the mixer, lay low.'],
    [/honey ?pot|bait|trap/, { blue: 'SPIDER', red: 'GHOST' }, ({ w, team }) => w.replay ? 'No honeypot in the range yet.' : team === 'blue'
      ? `The honeypot is on the ${w.job.bait.toUpperCase()} VPN. ${w.job.baited ? 'Sprung!' : 'Nobody has touched it.'}`
      : w.books.red.notes.find(n => /TRAP/.test(n)) || 'One of those VPNs smells wrong. We do not know which.'],
    [/where|money|loot|funds|bag|how much/, { blue: 'HOUND', red: 'MULE' }, ({ w, team }) => moneyReport(w, team)],
    [/evidence|proof|how sure/, { blue: 'HOUND', red: 'VIPER' }, ({ w, team }) => w.replay ? 'No evidence bar in the range. The issuer freezes any wallet the money really touched.' : team === 'blue'
      ? `${w.job.evidence}% on the board. The issuers want 70, Coinbase wants 50.`
      : 'Ask them yourself. We do not leave any on purpose.'],
    [/playbook|learn|rules?\b|lesson/, null, ({ w, team }) => w.books[team].notes.join(' / ') || 'Blank page. Ask again after a night.'],
    [/score|winning|who won|wins/, null, ({ w }) => `Red ${w.score.red}, blue ${w.score.blue}. ${sim.money(w.score.recovered)} ${w.replay ? 'frozen' : 'recovered'}, ${sim.money(w.score.lost)} lost.`],
    [/who are you|your (job|role)|who is/, null, ({ team, who }) => `${who}. I ${sim.CREW[team][who].replace(/s\b/, '')}.`],
    [/status|doing|what'?s up|sit ?rep|report|happening/, null, ({ w, team, who, named }) => {
      if (named) return `Me? ${w.crew[who].doing}.`;
      const crew = Object.keys(sim.CREW[team]).map(n => `${n}: ${w.crew[n].doing}`).join('. ');
      return `${w.replay ? 'Turn' : 'Night'} ${w.round}, ${w.phase}. ${crew}.`;
    }],
    [/^(hi|hey|yo|hello|sup)\b/, null, ({ team }) => team === 'blue' ? 'Listening. Make it quick, the chain does not stop.' : 'Talk. We are working.'],
  ];

  function reply(w, team, typed) {
    const text = typed.trim().toLowerCase();
    const named = Object.keys(sim.CREW[team]).find(n => new RegExp(`\\b${n.toLowerCase()}\\b`).test(text));
    if (!isQuestion(text)) {
      for (const [side, pattern, verb, arg] of ORDERS) {
        if (side !== team || !pattern.test(text)) continue;
        const [who, said] = w.order(team, verb, arg && arg(text, w));
        return { who, text: said };
      }
    }
    for (const [pattern, specialist, answer] of QUESTIONS) {
      if (!pattern.test(text)) continue;
      const who = named || (specialist ? specialist[team] : BOSS[team]);
      return { who, text: answer({ w, team, who, named }) };
    }
    return { who: named || BOSS[team], text: 'I only know the job. Try: status, money, playbook, help.' };
  }

  return { reply };
})();
if (typeof module !== 'undefined') module.exports = Chat;
