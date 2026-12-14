// The page: one clock, one place on screen at a time, and the panel where you talk to the teams.
(async () => {
  const $ = id => document.getElementById(id);
  const el = (tag, text = '', className = '') => Object.assign(document.createElement(tag), { textContent: text, className });
  // a page written by range/watch.js carries a round to act out
  const stage = $('stage'), world = window.ROUND ? Replay.create(window.ROUND) : Sim.create(Date.now() % 100000);
  let scenes, view = 'city', team = 'blue', speed = 1, card = null;

  // ---------- places you can inspect ----------
  const desk = (w, key) => w.desks[key] ? `${w.desks[key].who} is reviewing a case` : 'The line is quiet';
  const frozen = (w, token) => Sim.money(w.job.bags.filter(b => b.state === 'frozen' && b.token === token).reduce((sum, b) => sum + b.amount, 0));
  const issuer = (name, token) => ({
    title: name.toUpperCase(), blurb: `Issues ${token}. Can freeze a wallet and send the money home, once it believes you.`,
    facts: w => [`Desk: ${Sim.STAFF[name].join(', ')}`, desk(w, name), `Frozen right now: ${frozen(w, token)}`, `In circulation: ${Sim.money(w.chain.supply(token))}`],
  });
  const vpn = (key, name) => ({
    title: `${name} VPN`, blurb: 'A VPN stall in the alley. One of the two is the honeypot.',
    facts: w => [w.job.bait === key ? 'Blue has bait here tonight' : 'No bait here tonight', w.job.vpnUsed === key ? 'Red logged in here' : 'Nobody from red has logged in'],
  });
  const PLACES = {
    tether: issuer('tether', 'tUSD'),
    circle: issuer('circle', 'cUSD'),
    coinbase: {
      title: 'COINBASE', blurb: 'The door to real cash. Blocks deposits from wallets blue can point to.',
      facts: w => [`Desk: ${Sim.STAFF.coinbase.join(', ')}`, desk(w, 'coinbase'), `Wallets on watch: ${w.job.watch.size}`],
    },
    vault: {
      title: 'THE VAULT', blurb: 'Where the money sleeps between nights. Red wants in.',
      facts: w => [`${Sim.money(w.chain.balance('VAULT', 'tUSD'))} tUSD`, `${Sim.money(w.chain.balance('VAULT', 'cUSD'))} cUSD`],
    },
    mixer: {
      title: 'THE MIXER', blurb: 'Money goes in, money comes out, and nobody can say for sure whose is whose.',
      facts: w => [`Inside: ${Sim.money(w.chain.balance('MIXER', 'tUSD') + w.chain.balance('MIXER', 'cUSD') + w.chain.balance('MIXER', 'HRC'))}`],
    },
    swap: {
      title: 'SWAP STALL', blurb: 'Trades stable coins for HRC, the native coin. No company stands behind HRC, so nobody can freeze it.',
      facts: w => [`HRC out there: ${Sim.money(w.chain.supply('HRC'))}`, w.books.blue.watchSwap ? 'Blue has eyes on this stall' : 'Blue is not watching'],
    },
    vpnFree: vpn('free', 'FREE'),
    vpnGhost: vpn('ghost', 'GHOST'),
  };

  const place = key => ({ ...PLACES[key], ...world.cards?.[key] });
  function showCard(key) {
    card = key;
    $('card').hidden = !key;
    if (!key) return;
    const { title, blurb } = place(key), close = el('button', 'X'), list = el('ul');
    close.onclick = () => showCard(null);
    $('card').replaceChildren(close, el('h2', title), el('p', blurb), list);
    fillCard();
  }
  const fillCard = () => card && $('card').querySelector('ul').replaceChildren(...place(card).facts(world).map(f => el('li', f)));

  // ---------- moving around ----------
  const press = (selector, key, value) => document.querySelectorAll(selector).forEach(b => b.setAttribute('aria-pressed', b.dataset[key] === String(value)));
  const panel = open => { $('panel').hidden = !open; $('talk').hidden = open || view === 'city'; };

  function open(next) {
    view = next;
    showCard(null);
    stage.classList.remove('zoomed', 'pointing');
    stage.classList.toggle('zoomable', view !== 'city');
    for (const [name, s] of Object.entries(scenes)) s.root.hidden = name !== view;
    press('nav button', 'view', view);
    if (view !== 'city') {
      pick(view);
      $('talk').textContent = `TALK TO ${view.toUpperCase()} TEAM`;
      $('talk').style.setProperty('--team', `var(--${view})`);
    }
    // the city keeps the panel beside it; a war room gets the whole window
    panel(view === 'city' && innerWidth > 900);
    $('hint').textContent = view === 'city' ? 'CLICK AN HQ TO GO INSIDE. CLICK ANYTHING ELSE TO SEE WHAT IT IS.' : 'CLICK TO ZOOM. ESC FOR THE CITY.';
    lastFrame = 0;
  }

  // the pointer in the city's own pixels
  function at(event) {
    const s = scenes[view], r = s.root.getBoundingClientRect();
    return [(event.clientX - r.left) / r.width * s.W, (event.clientY - r.top) / r.height * s.H];
  }
  const under = event => {
    const [x, y] = at(event);
    return Object.keys(Views.HIT).find(k => { const [l, t, r, b] = Views.HIT[k]; return x >= l && x <= r && y >= t && y <= b; });
  };
  function zoomAt(event) {
    const r = stage.getBoundingClientRect();
    scenes[view].root.style.transformOrigin = `${(event.clientX - r.left) / r.width * 100}% ${(event.clientY - r.top) / r.height * 100}%`;
  }
  stage.addEventListener('mousemove', event => {
    if (view === 'city') stage.classList.toggle('pointing', !!under(event));
    else if (stage.classList.contains('zoomed')) zoomAt(event);
  });
  stage.addEventListener('click', event => {
    if (event.target.closest('.float')) return;
    if (view !== 'city') { zoomAt(event); stage.classList.toggle('zoomed'); return; }
    const key = under(event);
    if (key === 'red' || key === 'blue') open(key); else showCard(key || null);
  });
  document.querySelectorAll('nav button').forEach(b => b.onclick = () => open(b.dataset.view));
  addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (card) showCard(null); else open('city');
  });
  $('toggle').onclick = () => panel($('panel').hidden);
  $('talk').onclick = () => { panel(true); $('input').focus(); };

  const setSpeed = value => { speed = value; press('.speed button', 'speed', value); };
  document.querySelectorAll('.speed button').forEach(b => b.onclick = () => setSpeed(+b.dataset.speed));

  // ---------- chat ----------
  const talk = { red: [], blue: [] };
  const QUICK = world.quick || {
    red: ['status', 'where is the money?', 'use ghost vpn', 'swap to HRC', 'skip the mixer', 'lay low', 'playbook'],
    blue: ['status', 'where is the money?', 'freeze it', 'honeypot ghost', 'trace faster', 'playbook'],
  };
  function showChat() {
    $('chat').replaceChildren(...talk[team].map(m => {
      const li = el('li', '', m.who ? '' : 'you');
      if (m.who) li.append(el('b', m.who), m.text); else li.textContent = m.text;
      return li;
    }));
    $('chat').scrollTop = $('chat').scrollHeight;
  }
  function add(side, message) {
    talk[side].push(message);
    if (talk[side].length > 60) talk[side].shift();
    if (side === team) showChat();
  }
  function ask(text) {
    if (!text.trim()) return;
    const side = team;
    add(side, { text });
    const answer = Chat.reply(world, side, text);
    setTimeout(() => add(side, answer), 450);
  }
  function pick(side) {
    team = side;
    $('chat-box').classList.toggle('red-team', side === 'red');
    press('.tabs button', 'team', side);
    $('input').placeholder = `message ${side} team...`;
    $('quick').replaceChildren(...QUICK[side].map(q => Object.assign(el('button', q), { type: 'button', onclick: () => ask(q) })));
    showChat();
  }
  document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => pick(b.dataset.team));
  $('form').onsubmit = event => { event.preventDefault(); ask($('input').value); $('input').value = ''; };
  talk.red.push({ who: 'VIPER', text: world.hello?.red || 'Who let you in? Fine. Say help.' });
  talk.blue.push({ who: 'WARDEN', text: world.hello?.blue || 'Blue team here. Say help, or give an order.' });
  for (const [id, label] of Object.entries(world.labels || {})) $(id).previousElementSibling.textContent = label;
  if (world.note) document.querySelector('.note').textContent = world.note;

  // ---------- the panel ----------
  const seen = {};
  const changed = (key, value) => seen[key] !== value && (seen[key] = value, true);
  const short = a => a.startsWith('0x') || /^[A-Z]+$/.test(a) ? a : a.slice(0, 7);

  function ledgerRow(tx) {
    const li = el('li');
    const kind = tx.memo === 'FREEZE' ? 'frozen' : tx.to === 'CASHOUT' ? 'gone' : tx.memo === 'returned' ? 'back' : '';
    const what = tx.memo === 'FREEZE' ? `${tx.from} FROZE ${tx.to}` : `${short(tx.from)} > ${short(tx.to)}`;
    li.className = kind;
    li.append(el('span', what), el('span', `${Sim.money(tx.amount)} ${tx.token}`));
    return li;
  }
  function refresh() {
    const w = world;
    $('night').textContent = w.round;
    $('phase').textContent = w.phase;
    $('risk').textContent = Sim.money(w.atRisk());
    $('recovered').textContent = Sim.money(w.score.recovered);
    $('lost').textContent = Sim.money(w.score.lost);
    $('red-wins').textContent = w.score.red;
    $('blue-wins').textContent = w.score.blue;
    if (changed('txs', w.chain.history.length)) $('ledger').replaceChildren(...w.chain.history.slice(-8).reverse().map(ledgerRow));
    const block = w.chain.blocks[w.chain.blocks.length - 1];
    if (block) $('block').textContent = `BLOCK ${block.height}  ${block.hash}`;
    if (changed('feed', w.feed[w.feed.length - 1])) {
      $('feed').replaceChildren(...w.feed.slice(-30).map(f => { const li = el('li', '', f.team); li.append(el('b', f.who), ` ${f.text}`); return li; }));
      $('feed').scrollTop = $('feed').scrollHeight;
    }
    fillCard();
  }

  // ---------- go ----------
  const pause = ms => new Promise(r => setTimeout(r, ms));
  await Promise.race([Promise.all(['8px', '700 8px'].map(f => document.fonts.load(`${f} Silkscreen`))).catch(() => {}), pause(3000)]);
  scenes = await Views.build(stage, async (message, fraction) => {
    $('loading-text').textContent = message;
    $('loading-bar').value = fraction;
    await pause(60);
  }, world.plates, !world.replay);

  let last = performance.now(), lastFrame = 0, lastPanel = 0;
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (speed) world.tick(dt * speed);
    if (now - lastFrame >= 32) {
      lastFrame = now;
      const s = scenes[view];
      Views.enter(s);
      s.draw(world, now / 1000);
    }
    if (now - lastPanel >= 200) { lastPanel = now; refresh(); }
    requestAnimationFrame(frame);
  }
  pick('blue');
  setSpeed(1);
  open('city');
  $('loading').hidden = true;
  requestAnimationFrame(frame);
  window.game = { world, open };
})();
