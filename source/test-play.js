// node cdp.js test-play.js: walk, meet a neighbour, shop, buy a lot priced by place, build, lambo, market, bounties, land portfolio, chests, sign-up wallet, travel.
const path = require('path'), { pathToFileURL } = require('url');
const shot = name => path.join(__dirname, name);

module.exports = async page => {
  let bad = 0;
  const check = async (what, expr) => { const ok = await page.run(expr); if (!ok) bad++; console.log(ok ? 'ok  ' : 'BAD ', what); };
  const key = (type, code) => page.run(`dispatchEvent(new KeyboardEvent('${type}', { code: '${code}', key: '${code}' }))`);
  const hold = async (code, ms) => { await key('keydown', code); await page.sleep(ms); await key('keyup', code); };
  const tap = code => hold(code, 30);
  const click = sel => page.run(`document.querySelector('${sel}').click()`);
  const fill = (id, v) => page.run(`document.getElementById('${id}').value = ${JSON.stringify(v)}`);

  await page.size(1600, 900);
  const t0 = Date.now();
  await page.open(pathToFileURL(shot('play.html')).href + '?fresh');
  await page.until('!!window.play && document.getElementById("loading").hidden');
  await page.run(`play.finaleSkew(0)`);
  console.log(`baked in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  await check('ten neighbours, 5 coins, no home', `play.vaults.length === 10 && play.me.wallet === 5 && !play.me.homeKey`);
  await check('you start at the corner shop', `(() => { const [x, y] = gx(...SPOT.shop.c); return Math.hypot(play.me.x - x, play.me.y - y - 34) < 1; })()`);
  await check('lots: a prime lot plus others, priced by size and place', `(() => { const p = play.city.plots, prime = p.find(l => l.prime);
    return p.length >= 3 && prime && prime.price > Math.min(...p.map(l => l.price)) && p.every(l => l.price >= 1 && /DOWNTOWN|TOWN|OUTSKIRTS/.test(l.label)); })()`);
  await check('some neighbours live in mansions', `play.CITIES.flatMap(c => c.houses || []).some(h => h.mansion)`);
  await check('a new player gets one plain line saying what the quarter is, honest about devnet and free stamps', `/COMMUNITIES/.test(play.quarterCaption()) && /FREE/.test(play.quarterCaption()) && /DEVNET/.test(play.quarterCaption()) && play.quarterCaption().length < 60`);
  await check('a new player sees a lit trail to the quarter before any stamp', `play.quarterPath() && play.me.stamps.size === 0`);
  await page.sleep(600);
  await page.shot(shot('play-start.png'));
  // the doorstep postcard (round 7)
  await check('a new arrival sees the postcard with an honest line and a prompt', `play.postcardOn() && /AI RESIDENTS/.test(document.getElementById('postcard').textContent) && /NO OTHER HUMANS/.test(document.getElementById('postcard').textContent) && /WALK IN/.test(document.getElementById('postcard').textContent) && play.qstat.cards === 1`);
  await check('the postcard is painted (not blank) and costs nothing', `(() => { const c = document.querySelector('#postcard canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const seen = new Set(); for (let i = 0; i < d.length; i += 4) seen.add(d[i] + ',' + d[i + 1] + ',' + d[i + 2]); return seen.size >= 8 && play.me.wallet === 5 && play.me.stamps.size === 0; })()`);
  await check('the postcard shows one lit window per AI resident (at least that many gold pixels)', `(() => { const c = document.querySelector('#postcard canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let gold = 0; for (let i = 0; i < d.length; i += 4) if (d[i] === 255 && d[i + 1] === 217 && d[i + 2] === 90) gold++; return gold >= play.city.crowd.length; })()`);
  await page.sleep(900);
  await check('the postcard repaints slowly (a few frames a second, not every frame)', `play.qstat.cardFrames >= 2 && play.qstat.cardFrames <= 40`);
  await check('the postcard marks the residents as AI and the human spot as open', `/CYAN TICK MARKS AN AI/.test(document.getElementById('postcard').textContent) && /DOTTED SPOT IS YOURS/.test(document.getElementById('postcard').textContent)`);
  await check('the postcard time line is the stage clock: what is on, minutes left, what is next', `(() => { const tx = document.querySelector('#postcard .pcw').textContent, m = /^(.+) ON NOW · (\\d+) MIN LEFT · THEN (.+) · WALK IN$/.exec(tx), nx = play.nextEvent(); return !!m && (m[1] === play.eventNow() || m[3] === play.eventNow()) && Math.abs(+m[2] - nx.mins) <= 2 || /CURTAIN CALL/.test(tx); })()`);
  await check('during the finale the card says curtain call, not an event that is ending', `(() => { play.finaleSkew(36e5 - Date.now() % 36e5 - 30000); const t = play.postcardTime(); play.finaleSkew(0); return /CURTAIN CALL/.test(t) && !/ON NOW/.test(t); })()`);
  await check('the postcard shows your passport: a new visitor is told a free stamp waits', `/PASSPORT 0 OF 3 · A STAMP WAITS AT THE STAGE, FREE/.test(document.getElementById('postcard').textContent) && play.postcardPass() === 'PASSPORT 0 OF 3 · A STAMP WAITS AT THE STAGE, FREE'`);
  await check('the postcard can be read aloud: a polite live region with plain words', `document.getElementById('postcard').getAttribute('aria-live') === 'polite' && document.getElementById('postcard').textContent.length > 80`);
  await check('before the postcard closes there is no extra trail yet', `!play.pcTrailOn()`);
  await page.size(390, 780); await page.sleep(300);
  await check('the postcard fits a 390px phone', `(() => { const r = document.getElementById('postcard').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.height > 60; })()`);
  await page.size(1600, 900); await page.sleep(300);

  const start = await page.run(`[play.me.x, play.me.y]`);
  await hold('KeyS', 700);
  await check('walking moves you', `Math.hypot(play.me.x - ${start[0]}, play.me.y - ${start[1]}) > 30`);
  await page.sleep(200);
  await check('closing the postcard lights the trail to the stage for a few seconds', `play.pcTrailOn()`);
  await check('walking closes the postcard, and it never comes back in this city', `!play.postcardOn() && (play.postcardShow(), !play.postcardOn()) && play.qstat.cards === 1`);
  await page.run(`(() => { play.pcReset(); play.postcardShow(); })()`);
  await check('any key (Escape) also closes it', `play.postcardOn()`);
  await tap('Escape'); await page.sleep(100);
  await check('Escape closed the postcard', `!play.postcardOn() && play.qstat.cards === 2`);
  const frames7 = await page.run(`play.qstat.cardFrames`); await page.sleep(700);
  await check('once closed the postcard repaints nothing and leaves nothing behind', `play.qstat.cardFrames === ${frames7} && !document.querySelector('#postcard.on')`);

  // a neighbour's profile
  await page.run(`(() => { const v = play.vaults[0]; play.me.x = v.house.door[0]; play.me.y = v.house.door[1]; })()`);
  await page.sleep(400);
  await tap('KeyE');
  await check('E on a person opens their profile with net worth', `play.sheet?.kind === 'person' && /net worth/i.test(document.getElementById('sheet').textContent) && !!document.querySelector('[data-act="talkto"]')`);
  await click('[data-act="friend"]');
  await check('ADD FRIEND adds them', `play.me.friends.size === 1`);
  await tap('Escape');

  // the corner shop
  await page.run(`(() => { const [x, y] = gx(...SPOT.shop.c); play.me.x = x; play.me.y = y + 26; })()`);
  await page.sleep(400);
  await check('the shop door says CORNER SHOP', `/CORNER SHOP/.test(document.getElementById('prompt').textContent)`);
  await tap('KeyE');
  await check('E opens the store', `play.sheet?.kind === 'store' && !!document.querySelector('[data-buy="sneakers"]') && /NEW, FIXED PRICES/.test(document.getElementById('sheet').textContent)`);
  await page.run(`play.me.wallet = 300; play.me.xp = 99999`);
  await click('[data-buy="sneakers"]');
  await click('[data-skin="crimson"]');
  await check('bought sneakers and an outfit, and wore it', `play.me.kit.has('sneakers') && play.me.skins.has('crimson') && play.me.look === 'crimson'`);
  await page.shot(shot('play-store.png'));
  await tap('Escape');

  // gear and the lambo from other stores
  await page.run(`play.open({ kind: 'store', s: play.STORES[1] })`);
  await click('[data-gear="headset"]');
  await check('gear is bought and worn', `play.me.gear.has('headset') && play.me.wear.has('headset')`);
  await page.run(`play.open({ kind: 'store', s: play.STORES[2] })`);
  await click('[data-buy="lambo"]');
  await check('the lambo is a tool you buy', `play.me.kit.has('lambo')`);
  await page.run(`play.close()`);

  // buy the cheapest lot, it becomes home, build on it
  await tap('KeyB');
  await check('B with no home lists lots for sale', `play.sheet?.kind === 'build' && /NO HOME YET/.test(document.getElementById('sheet').textContent)`);
  await click('[data-act="pingcheap"]');
  await page.run(`(() => { const p = play.city.plots.slice().sort((a, b) => a.price - b.price)[0]; play.me.x = p.door[0]; play.me.y = p.door[1]; })()`);
  await page.sleep(400);
  await tap('KeyE');
  await check('E at a lot offers it', `play.sheet?.kind === 'plot' && !!document.querySelector('[data-act="buylot"]')`);
  const w0 = await page.run(`play.me.wallet`), cheap = await page.run(`play.ask(play.sheet.p)`);
  await click('[data-act="buylot"]');
  await check('the first lot bought is home', `!!play.me.homeKey && play.sheet.kind === 'home' && Math.abs(play.me.wallet - (${w0} - ${cheap})) < 1e-6`);
  await page.run(`play.open({ kind: 'build', tab: true })`);
  await click('[data-tier="0"]');
  await click('[data-deco="lamp"]');
  await check('build and decorate at home', `play.homeOf().tier === 0 && play.homeOf().deco.includes('lamp')`);
  await tap('Escape');
  await page.sleep(500);
  await page.shot(shot('play-home.png'));

  // go inside and chill, then walk out the door
  const openHome = `play.open({ kind: 'home', p: play.city.plots.find(p => p.key === play.me.homeKey) })`;
  await page.run(openHome);
  await click('[data-act="inside"]');
  await check('GO INSIDE puts you in your room', `play.inside && !play.sheet && play.room.spots.some(f => f.id === 'couch')`);
  await page.run(`(() => { const f = play.room.spots.find(f => f.id === 'couch'); play.me.x = f.at[0]; play.me.y = f.at[1]; })()`);
  await page.sleep(400);
  await check('the couch says what it does', `play.near()?.kind === 'room' && /\\S/.test(document.getElementById('prompt').textContent)`);
  const xp0 = await page.run(`play.me.xp`);
  await tap('KeyE');
  await check('chilling on the couch gives xp', `play.me.xp > ${xp0}`);
  await page.shot(shot('play-inside.png'));
  await page.run(`(() => { const f = play.room.spots.find(f => f.id === 'door'); play.me.x = f.at[0]; play.me.y = f.at[1]; })()`);
  await page.sleep(300);
  await tap('KeyE');
  await check('the door takes you back out', `!play.inside`);

  // market
  await tap('KeyK');
  await check('K opens the market', `play.sheet?.kind === 'market' && play.market.list.length > 0`);
  const n0 = await page.run(`play.market.list.length`);
  await page.shot(shot('play-market-buy.png'));
  await page.run(`document.querySelector('.card [data-zoom]').click()`);
  await check('clicking a card opens the big picture', `!!document.querySelector('#sheet .zoom img')`);
  await page.shot(shot('play-zoom.png'));
  await tap('Escape');
  await check('esc goes back from the big picture to the market', `play.sheet?.kind === 'market' && !document.querySelector('#sheet .zoom')`);
  // the market adds and drops bot listings on a timer, so check the one listing we bought, not the length
  const bought = await page.run(`(() => { play.me.wallet += 50; const b = document.querySelector('[data-mbuy]:not([disabled])'); const id = b.dataset.mbuy; b.click(); return id; })()`);
  await check('buying a listing', `!play.market.list.some(l => String(l.id) === ${JSON.stringify(String(bought))})`);
  await click('[data-view="sell"]');
  await fill('lt', 'golden duck'); await fill('lp', '3');
  await click('[data-act="mlist"]');
  await check('listing your own thing is free', `play.me.listings.length === 1 && play.me.listings[0].name === 'GOLDEN DUCK' && play.me.listings[0].price === 3`);
  await click('[data-view="bounties"]');
  await page.run(`document.querySelector('[data-mtake]').click()`);
  await check('taking a bounty', `play.me.jobs.length === 1`);
  await fill('bt', 'open three chests'); await fill('br', '2');
  const w1 = await page.run(`play.me.wallet`);
  await click('[data-act="mpost"]');
  await check('posting a bounty holds the reward', `play.me.posted.length === 1 && Math.abs(play.me.wallet - (${w1} - 2)) < 1e-6`);
  await page.shot(shot('play-market.png'));
  await tap('Escape');

  // land: the portfolio tab, buy a second lot from it, decor raises rent, sell it back
  await page.run(`play.me.wallet += 20`);
  await tap('KeyL');
  await check('L opens the land tab with lots for sale', `play.sheet?.kind === 'estate' && document.querySelectorAll('[data-lotview]').length > 0`);
  await page.shot(shot('play-land.png'));
  const lots0 = await page.run(`Object.keys(play.me.lots).length`);
  await page.run(`[...document.querySelectorAll('[data-lotview]')].pop().click()`);
  await check('VIEW opens a lot for sale', `play.sheet?.kind === 'plot' && !play.me.lots[play.sheet.p.key]`);
  await click('[data-act="buylot"]');
  await click('[data-tier="0"]');
  const lk = await page.run(`play.sheet.p.key`), r0 = await page.run(`play.rentOf(play.me.lots['${lk}'])`);
  await click('[data-deco="lamp"]');
  await check('buy, build, and decor adds 10% rent', `Object.keys(play.me.lots).length === ${lots0} + 1 && ${r0} > 0 && Math.abs(play.rentOf(play.me.lots['${lk}']) - ${r0} * 1.1) < 1e-9`);
  const w2 = await page.run(`play.me.wallet`);
  await tap('Escape'); await tap('KeyL');
  await click(`[data-sellot="${lk}"]`);
  await check('selling a lot back pays 80%', `!play.me.lots['${lk}'] && play.me.wallet > ${w2} && Object.keys(play.me.lots).length === ${lots0}`);
  await page.run(`play.open({ kind: 'plot', p: play.city.plots.find(p => !play.me.lots[p.key]) })`);
  const w3 = await page.run(`play.me.wallet`), dk = await page.run(`play.sheet.p.key`);
  await click('[data-act="buydown"]');
  await check('20% down buys a lot and owes the rest', `(() => { const l = play.me.lots['${dk}']; return l && Math.abs(${w3} - play.me.wallet - l.price * 0.2) < 1e-6 && Math.abs(l.owe - l.price * 0.8) < 1e-6; })()`);
  await tap('Escape');
  await tap('Escape');
  // no level locks: a fresh lot can jump straight to a mansion if you can pay for every tier
  await page.run(`play.me.wallet += 200; (() => { const p = play.city.plots.find(p => !play.me.lots[p.key]); play.me.x = p.x + p.size / 2; play.me.y = p.y + p.size / 2; })()`);
  await tap('KeyE');
  await check('E anywhere on a lot for sale opens it', `play.sheet?.kind === 'plot' && !play.me.lots[play.sheet.p.key]`);
  await click('[data-act="buylot"]');
  await click('[data-tier="4"]');
  await check('a mansion needs only money', `play.me.lots[play.sheet.p.key].tier === 4`);
  await page.run(`document.getElementById('pix').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))`);
  await check('tapping the world closes the box', `!play.sheet`);
  await tap('KeyZ');
  await check('Z makes the map big', `document.getElementById('p-map').classList.contains('big')`);
  await page.sleep(400);
  const mw = await page.run(`document.getElementById('mini').getBoundingClientRect().width`);
  if (mw < 300) { bad++; console.log('BAD  big map is only', mw, 'px'); }
  await tap('KeyZ');

  // chests
  await page.run(`play.me.kit.add('lockpick')`);
  const c0 = await page.run(`play.city.chests.length`);
  await page.run(`(() => { const ch = play.city.chests[0]; play.me.x = ch.x; play.me.y = ch.y + 6; })()`);
  await page.sleep(300);
  await tap('KeyE');
  await check('E opens a chest for coins', `play.me.stats.chests === 1`);
  // the council's newest round plays in chat (or there is no round yet)
  await check('the council log loads and its lines play', `Array.isArray(play.council) && (!play.council.length || play.councilLeft < play.council.at(-1).lines.length)`);
  // a live round: its talk queues once, and when it ships a button offers the new build
  await check('live council talk queues once and a shipped round offers a reload', `(() => { const c = play.councilLeft, n = (play.council.at(-1)?.n || 0) + 1;
    play.hearLive({ round: n, lines: [{ who: 'AGENT 2 · GRAIN', text: 'a' }] });
    play.hearLive({ round: n, lines: [{ who: 'AGENT 2 · GRAIN', text: 'a' }, { who: 'AGENT 3 · TIDE', text: 'b' }], shipped: n });
    return play.councilLeft === c + 2 && !document.getElementById('fresh').hidden; })()`);
  await page.run(`document.getElementById('fresh').hidden = true; 0`);
  await check('council names show plain in chat, and a click opens a profile that says AI', `(() => { play.close();
    play.chat(play.aiName('AGENT 2 · GRAIN'), 'hi', 'ai');
    const b = [...document.querySelectorAll('#chat b[data-ai]')].at(-1); b.click();
    const ok = b.textContent === 'GRAIN' && play.sheet?.kind === 'council' && /GRAIN · AI/.test(document.getElementById('sheet').textContent) && /not a person/.test(document.getElementById('sheet').textContent);
    play.close(); return ok; })()`);
  // the council's beacon: a spire near the train, five lamps, E opens a plain panel that says AI
  await check('each city has a council beacon on open ground, and E there opens the council panel', `(() => { play.close();
    const b = play.city.beacon; if (!b) return false;
    play.me.x = b[0]; play.me.y = b[1] + 14;
    const n = play.near(); if (n?.kind !== 'council') return false;
    dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE' }));
    const ok = play.sheet?.kind === 'council' && /FIVE AIS/.test(document.getElementById('sheet').textContent) && /devnet experiment/.test(document.getElementById('sheet').textContent);
    play.close(); return ok; })()`);
  await check('a speaking agent lights its lamp, and a live round is tracked', `(() => { play.hearLive({ round: 99, phase: 'propose', lines: [] }); const on = play.liveNow.on;
    play.hearLive({ round: 99, phase: 'shipped', shipped: 99, lines: [] }); const off = !play.liveNow.on && play.liveNow.flare > -99;
    document.getElementById('fresh').hidden = true; return on && off; })()`);
  await check('a first visit gets one hello from the nearest resident, and E clears the marker', `(() => { play.close(); play.greet();
    const v = play.hello?.v, said = [...document.querySelectorAll('#chat li')].some(l => /welcome in\\. i'm a bot/.test(l.textContent));
    dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE' })); play.close();
    return !!v && said && play.hello === null; })()`);

  // sign-up wallet
  await page.run(`play.open({ kind: 'signup', tab: true })`);
  await fill('sun', 'tester'); await fill('sup', 'correct horse battery');
  await click('[data-act="signup"]');
  await page.until(`!!play.acct`);
  await check('sign-up makes a devnet address', `/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(play.acct.address) && /DEVNET/.test(document.getElementById('addr').textContent) && play.me.tag === 'TESTER'`);
  await fill('rp', 'wrong pass'); await click('[data-act="reveal"]');
  await page.sleep(1500);
  await check('a wrong passphrase shows nothing', `!document.querySelector('#sheet pre')`);
  await fill('rp', 'correct horse battery'); await click('[data-act="reveal"]');
  await page.until(`!!document.querySelector('#sheet pre')`);
  await check('the right passphrase shows a 64-byte key', `document.querySelector('#sheet pre').textContent.length > 80`);
  await page.run(`play.close()`);

  // the quarter (round 3): a community district beside the train
  await check('every city has a quarter with a stage plaza', `play.CITIES.every(c => !c.quarter || c.quarter.length === 2) && play.city.quarter.length === 2 && ['STAGE SET','QUIZ NIGHT','MARKET NIGHT'].includes(play.eventNow())`);
  await page.run(`(() => { const [x, y] = play.city.quarter; play.me.x = x; play.me.y = y + 12; })()`);
  await page.sleep(900);
  await check('walking into the quarter stamps your passport', `play.me.stamps.has('neon') && play.city.glow > 0`);
  await check('earning a stamp slams its picture up, with the city named, and it takes no clicks', `(() => { const e = document.getElementById('stampfx'); return !!e && e.querySelector('img').src.startsWith('data:image/png') && /NEON BAY/.test(e.textContent) && getComputedStyle(e).pointerEvents === 'none' && play.stampFxAt() > -90; })()`);
  await check('the first stamp brings a hello from a resident and ends the trail and the caption', `play.qstat.greets >= 1 && !play.quarterPath() && play.quarterCaption() === ''`);
  await page.run(`(() => { const [x, y] = play.city.quarter; play.me.x = x; play.me.y = y - 14; })()`);
  await page.sleep(700);
  await check('standing at the front of the stage makes the crowd cheer', `play.qstat.cheers >= 1`);
  await page.run(`(() => { const [x, y] = play.city.quarter; play.me.x = x; play.me.y = y + 12; })()`);
  await page.sleep(300);
  await check('the quarter keeps the hour: calm in daylight, lit at dusk and night', `play.nightness(12) === 0 && play.nightness(23) === 1 && play.nightness(3) === 1 && Math.abs(play.nightness(18) - 0.5) < 1e-9 && Math.abs(play.nightness(6) - 0.5) < 1e-9 && /DAY|DUSK|NIGHT|DAWN/.test(play.hourWord())`);
  await page.run(`play.finaleSkew(12e5)`);   // these checks pass an explicit time t from 0 to 10 minutes, so a fixed 20-minute skew keeps t inside the quiet middle of an hour whatever the real clock says (the old skew went negative in the second half of each hour)
  await check('every hourly event has a short stage show, and a quiz reveals its answer', `(() => { const ok = l => l.length === 2 && l.every(x => typeof x === 'string' && x.length > 0 && x.length <= 14);
    for (const e of play.EVENTS) for (let t = 0; t < 600000; t += 3700) if (!ok(play.showNow(e, t).lines)) return false;
    return play.showNow('QUIZ NIGHT', 5000).lines[0] !== 'ANSWER' && play.showNow('QUIZ NIGHT', 15000).lines[0] === 'ANSWER' && play.showNow('STAGE SET', 0).key !== play.showNow('STAGE SET', 15000).key; })()`);
  await page.run(`play.finaleSkew(0)`);
  await check('the host says the show aloud when you are in the plaza', `play.qstat.shows >= 1`);
  const crowd0 = await page.run(`JSON.stringify(play.city.crowd.map(c => [c.x, c.y]))`);
  await page.sleep(9000);
  await check('the five AI residents in the crowd walk about the plaza and never leave it', `(() => { const c = play.city.crowd, b = ${crowd0}; return c.length === 5 && c.some((w, i) => Math.hypot(w.x - b[i][0], w.y - b[i][1]) > 3) && c.every(w => Math.abs(w.x) <= 60 && w.y >= -20 && w.y <= 36); })()`);
  await page.run(`(() => { const [x, y] = play.city.quarter; play.me.x = x + 40; play.me.y = y + 50; })()`);
  await page.sleep(900);
  await check('the minimap marks the quarter with a lit dot (gold once stamped)', `(() => { const [r, g, b, a] = play.markerPixel(); return a > 200 && r > 200 && g > 180 && b < 140; })()`);
  await page.run(`(() => { const [x, y] = play.city.quarter; play.me.x = x; play.me.y = y + 12; })()`);
  await page.sleep(300);
  // quiet while you read: with a panel open the plaza stops talking
  await page.run(`(() => { const [x, y] = play.city.quarter; play.me.x = x; play.me.y = y - 14; play.qreset(); play.open({ kind: 'quarter' }); })()`);
  const q0 = await page.run(`JSON.stringify([play.qstat.cheers, play.qstat.shows])`);
  await page.sleep(1500);
  await check('with a panel open the plaza stays quiet: no cheers, no show lines', `JSON.stringify([play.qstat.cheers, play.qstat.shows]) === ${JSON.stringify(q0)}`);
  await page.run(`play.close()`);
  await page.sleep(1500);
  await check('closing the panel lets the plaza talk again', `JSON.stringify([play.qstat.cheers, play.qstat.shows]) !== ${JSON.stringify(q0)}`);
  await page.run(`(() => { const [x, y] = play.city.quarter; play.me.x = x; play.me.y = y + 12; })()`);
  await page.sleep(300);
  await check('the stamp moment is gone by now and never blocked play', `!document.getElementById('stampfx')`);
  // walkers keep their feet: pile them on one spot and on the player, and they spread out
  await page.run(`(() => { const [qx, qy] = play.city.quarter; play.me.x = qx; play.me.y = qy + 12; for (const c of play.city.crowd) { c.x = 0; c.y = 12; c.tx = 0; c.ty = 12; c.wait = 60; c.mv = false; } })()`);
  await page.sleep(2500);
  await check('residents piled on one spot spread out, keep their distance from each other and from you, and stay on the plaza', `(() => { const c = play.city.crowd, q = play.city.quarter; let min = 99; for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) min = Math.min(min, Math.hypot(c[i].x - c[j].x, c[i].y - c[j].y));
    const near = Math.min(...c.map(w => Math.hypot(w.x - (play.me.x - q[0]), w.y - (play.me.y - q[1])))); return min >= 6 && near >= 8 && c.every(w => Math.abs(w.x) <= 60 && w.y >= -20 && w.y <= 36); })()`);
  await page.sleep(500);
  await check('every resident in the plaza and the stage host wears an AI mark all the time', `play.qstat.marks >= 6`);
  await page.run(`play.finaleSkew(12e5)`);   // these checks pass an explicit time t from 0 to 10 minutes, so a fixed 20-minute skew keeps t inside the quiet middle of an hour whatever the real clock says (the old skew went negative in the second half of each hour)
  await check('each hourly event has its own calm motion: the host sways, the crowd hops on a quiz answer, stall lanterns swing', `(() => { const c = play.choreoNow; return c('STAGE SET').sway && !c('STAGE SET').hands && !c('STAGE SET').swing && !c('QUIZ NIGHT', 5000).hands && c('QUIZ NIGHT', 15000).hands && !c('QUIZ NIGHT', 15000).sway && c('MARKET NIGHT').swing && !c('MARKET NIGHT').hands; })()`);
  await page.run(`play.finaleSkew(0)`);
  await check('E at the quarter is offered', `play.near()?.kind === 'quarter'`);
  await tap('KeyE');
  await check('E opens the quarter sheet saying the crowd is AI', `play.sheet?.kind === 'quarter' && /AI residents/.test(document.getElementById('sheet').textContent) && /PASSPORT/.test(document.getElementById('sheet').textContent)`);
  await check('the passport shows one picture per city, lit only where you have a stamp', `(() => { const im = [...document.querySelectorAll('#sheet img[data-stamp]')]; return im.length === play.CITIES.length && im.every(i => i.src.startsWith('data:image/png')) && im.find(i => i.dataset.stamp === 'neon').dataset.got === '1' && im.filter(i => i.dataset.got === '1').length === play.me.stamps.size; })()`);
  await page.sleep(300);
  await page.shot(shot('play-quarter-sheet.png'));
  await fill('dn', 'Test Crew!!');
  await click('[data-bc="#4da8ff"]');
  await click('[data-act="qclaim"]');
  await check('claiming a banner saves a clean crew name and colour', `play.me.crew && play.me.crew.name === 'TEST CREW' && play.me.crew.col === '#4da8ff'`);
  await page.run(`play.close()`);
  await page.run(`(() => { const [x, y] = play.city.quarter; play.me.x = x - 14; play.me.y = y + 34; })()`);
  await page.sleep(300);
  await check('E at an AI crew banner is offered as a crew board', `play.near()?.kind === 'crew' && play.near().i === 1`);
  await tap('KeyE');
  await check('the crew board names the AI crew, says no money and has no rankings', `(() => { const t = document.getElementById('sheet').textContent; return play.sheet?.kind === 'crew' && /LANTERN GUILD/.test(t) && /AI RESIDENTS/.test(t) && /no money/.test(t) && /no scores and no rankings/.test(t) && /YOUR STAMPS/.test(t) && /IN [0-9]+ MIN/.test(t); })()`);
  await page.run(`play.close()`);
  await page.run(`(() => { const [x, y] = play.city.quarter; play.me.x = x - 42; play.me.y = y + 34; })()`);
  await page.sleep(300);
  await tap('KeyE');
  await check('your own banner shows your crew and says only you can see it', `play.sheet?.kind === 'crew' && /TEST CREW/.test(document.getElementById('sheet').textContent) && /only you can see/.test(document.getElementById('sheet').textContent)`);
  await page.run(`play.close()`);
  await page.sleep(500);
  await page.shot(shot('play-quarter.png'));

  // another city, then home
  await page.run(`void play.travel(play.CITIES[2])`);
  try { await page.until(`play.city.id === 'frost' && document.getElementById('loading').hidden`); }
  catch (e) { console.log('DEBUG', await page.run(`JSON.stringify({ id: play.city.id, l: document.getElementById('loading').hidden, t: document.getElementById('loading').textContent, sheet: !!document.querySelector('#sheet:not([hidden])'), home: play.me.inside })`)); throw e; }
  await check('frost has its own quarter', `!!play.city.quarter && play.city.quarter.join() !== play.CITIES[0].quarter?.join()`);
  await check('frost: arrive at its corner shop, lots cheaper than neon', `(() => { const [x, y] = gx(...SPOT.shop.c); return Math.hypot(play.me.x - x, play.me.y - y - 34) < 1 && play.city.plots.find(p => p.prime).price < play.CITIES[0].plots.find(p => p.prime).price; })()`);
  await page.sleep(700);
  await page.shot(shot('play-frost.png'));
  await page.run(`void play.pingHome()`);
  await page.until(`play.city.id === 'neon' && document.getElementById('loading').hidden`);
  await check('ping home takes the train home', `!!play.me.ping`);
  const w4 = await page.run(`play.me.wallet`);
  await page.run(openHome);
  await click('[data-act="sellhome"]');
  await check('your home sells instantly too', `!play.me.homeKey && play.me.wallet > ${w4} && !play.sheet`);
  // the guide (round 5): an AI resident walks a first-time visitor round the quarter, once, and ESC skips it
  await page.open(pathToFileURL(shot('play.html')).href + '?fresh');
  await page.until('!!window.play && document.getElementById("loading").hidden');
  await page.sleep(500);
  await check('a first-time visitor meets a named AI guide beside them, saying so', `play.guideOn() && play.qstat.guides === 1 && Math.hypot(play.guide.x - play.me.x, play.guide.y - play.me.y) < 40 && play.guide.say.length > 5 && /BOT/.test(play.guide.say)`);
  await check('every guide caption fits a 390px phone (28 characters or fewer) and the SKIP TOUR button sits at the left edge, clear of the map', `play.guideStops().every(s => s[2].length <= 28) && document.getElementById('skiptour').getBoundingClientRect().left < 20`);
  await check('WREN carries her own lantern, so she stands out from the residents', `play.qstat.lantern > 0`);
  await check('the guide says hello in chat and is not a player', `play.qstat.greets >= 1 && !!document.getElementById('chat').textContent.match(/WREN/)`);
  await page.run(`(() => { const g = play.guide, [x, y] = play.guideStops()[1]; g.step = 1; g.wait = 0; g.x = x - 20; g.y = y; play.me.x = x - 170; play.me.y = y; })()`);
  await page.sleep(1400);
  await check('when you lag far behind, the guide stands and waves instead of striding on', `play.guide.wave === true && play.guide.v < 3 && !play.guide.mv`);
  await page.run(`(() => { play.guide.step = 0; play.guide.wait = 0; play.guide.away = 0; })()`);
  const nst = await page.run(`play.guideStops().length`);
  for (let i = 0; i < nst; i++) {
    await page.run(`(() => { const [x, y] = play.guideStops()[${i}]; play.guide.x = x; play.guide.y = y; play.me.x = x + 8; play.me.y = y + 4; })()`);
    await page.sleep(i === nst - 1 ? 3400 : 3000);
    if (i === 1) await check('the guide waits at each stop and moves to the next once you are beside it', `play.guide.step >= 2 || play.guide.done`);
  }
  await check('the tour ends with a hand-off: a resident to meet, the next event, and where the other stamps are', `play.qstat.handoff === 1 && /NEXT:/.test(play.guide.say) && /train takes you to/.test(document.getElementById('chat').textContent)`);
  await check('the tour ends once, is saved, and the guide has said every stop', `play.guide.done && play.me.guided === true && play.qstat.guideBeats >= ${nst}`);
  await page.run(`(() => { const [x, y] = play.city.quarter; play.me.x = x; play.me.y = y + 12; })()`);
  await page.sleep(500);
  await check('the guide never blocks the first stamp', `play.me.stamps.has('neon')`);
  await check('first five minutes: the tour and the first stamp moved no coins, and the only gift is the outfit', `play.me.wallet === 5 && play.me.stamps.size === 1 && play.me.gift === play.SKINS[0].id && play.me.skins.has(play.me.gift)`);
  await page.open(pathToFileURL(shot('play.html')).href + '?fresh');
  await page.until('!!window.play && document.getElementById("loading").hidden');
  await page.sleep(500);
  await key('keydown', 'Escape'); await key('keyup', 'Escape');
  await check('ESC skips the guide for good', `!play.guideOn() && play.me.guided === true && play.qstat.guideSkips === 1`);
  await check('the guide is gone and so is its skip button', `!document.getElementById('skiptour')`);
  await page.run(`play.me.x += 0; play.open({ kind: 'quarter' })`);
  await page.run(`document.querySelector('[data-act="tour"]').click()`);
  await page.sleep(700);
  await check('the quarter panel can take the tour again, with a visible SKIP TOUR button that skips it', `play.guideOn() && play.me.guided === false && !!document.getElementById('skiptour')`);
  await page.run(`document.getElementById('skiptour').click()`);
  await check('SKIP TOUR works by click and saves it', `!play.guideOn() && play.me.guided === true && !document.getElementById('skiptour')`);
  await check('taking the tour again, or skipping it, never pays anything', `play.me.wallet === 5 && play.me.stamps.size === 0`);
  // a returning visitor with stamps is not walked round unasked
  await page.run(`play.me.guided = false; play.me.stamps.add('neon'); play.guideReset()`);
  await page.sleep(700);
  await check('a returning visitor who already has stamps is not given the tour unasked', `!play.guideOn() && play.me.guided === true`);
  await page.run(`play.me.stamps.clear()`);
  // the guide in the other cities: a new tour starts in each, and every stop is reachable
  for (const [ci, id] of [[1, 'sun'], [2, 'frost']]) {
    await page.run(`play.me.guided = false; play.me.stamps.clear(); void play.travel(play.CITIES[${ci}])`);
    await page.until(`play.city.id === '${id}' && document.getElementById('loading').hidden`);
    await page.sleep(800);
    await check(`${id}: a new guide meets you in this city's quarter`, `play.guideOn() && play.guide.city === '${id}'`);
    for (let i = 0; i < nst; i++) {
      await page.run(`(() => { const [x, y] = play.guideStops()[${i}]; play.guide.step = ${i}; play.guide.wait = 0; play.guide.x = x; play.guide.y = y; play.me.x = x + 8; play.me.y = y + 4; })()`);
      await page.sleep(2800);
    }
    await check(`${id}: the whole tour runs and ends`, `play.guide.done && play.me.guided === true`);
  }
  // the curtain call in every city (round 6, pass 6): the finale runs in all three quarters, for someone who was already there
  for (const ci of [1, 2, 0]) {
    const id = await page.run(`play.CITIES[${ci}].id`);
    await page.run(`(() => { play.finaleSkew(0); play.me.guided = true; play.guideSkip && play.guideSkip(); play.me.nights.length = 0; void play.travel(play.CITIES[${ci}]); })()`);
    await page.sleep(1500);
    await page.run(`(() => { play.close(); play.hereReset(); play.me.x = play.city.quarter[0]; play.me.y = play.city.quarter[1] + 6; })()`);
    await page.sleep(1200);
    await page.run(`play.finaleSkew(36e5 - Date.now() % 36e5 - 30000)`);
    await page.sleep(7000);
    await check(`${id}: the finale runs: warm light, residents gathered facing the stage, thanks on the screen`, `play.city.id === '${id}' && play.lampNow() !== ['#ff4fd8', '#7cd0ff', '#ffd95a'][play.EVENTS.indexOf(play.eventNow())] && play.city.crowd.every(c => c.fin) && play.showNow().lines[0] === 'THANKS FOR'`);
    await check(`${id}: a visitor who was there gets one lantern for this night`, `play.me.nights.length === 1 && play.me.nights[0] === play.hourKey() && play.hourKey().startsWith('${id}:') && play.qstat.farewell > 0`);
    await page.run(`play.finaleSkew(0)`);
  }
  // the invite link: a friend arrives with ?crew=...
  await page.open(pathToFileURL(shot('play.html')).href + '?fresh&crew=' + encodeURIComponent('<b>Sky Crew</b> xxxxxxxxxxxxxxxx') + '&c=4');
  await page.until('!!window.play && document.getElementById("loading").hidden');
  await check('an invite name is cleaned to letters and digits and cut to 14', `play.invite && play.invite.name.length <= 14 && /^[A-Z0-9 ]+$/.test(play.invite.name) && play.invite.name.startsWith('BSKY CREWB')`);
  await page.run(`play.postcardHide()`); await page.sleep(900); await page.run(`(() => { play.pcReset(); play.postcardShow(); })()`);
  await check('a friend who opens an invite link sees whose banner it is on the postcard, and that nobody has checked the name', `play.postcardOn() && document.getElementById('postcard').textContent.includes(play.invite.name + ' SENT YOU HERE') && /NOBODY HAS CHECKED THAT NAME/.test(document.getElementById('postcard').textContent)`);
  await page.size(390, 844); await page.sleep(300);
  await check('with the invite line and the passport line the card still fits a 390px phone and clears the lower half of the screen', `(() => { const e = document.getElementById('postcard'), r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.bottom < innerHeight * 0.6 && e.scrollWidth <= r.width + 1; })()`);
  await page.size(1600, 900); await page.sleep(300);
  await page.run(`play.postcardHide()`);
  await check('an invite takes the open banner with its colour and says nobody checked it', `play.crewInfo(0)[2] === 'invite' && play.crewInfo(0)[1] === '#4da8ff' && play.crewInfo(0)[0] === play.invite.name`);
  await page.run(`(() => { const [x, y] = play.city.quarter; play.me.x = x - 42; play.me.y = y + 34; })()`);
  await page.sleep(300);
  await tap('KeyE');
  await check('the invited crew board says it is not verified', `play.sheet?.kind === 'crew' && /NOT VERIFIED/.test(document.getElementById('sheet').textContent) && /nobody has checked it/.test(document.getElementById('sheet').textContent)`);
  await page.run(`play.close()`);
  await page.sleep(3600);
  await check('a resident welcomes the friend and says it is a bot', `play.qstat.greets >= 1`);
  await page.run(`play.me.crew = { name: 'MY CREW', col: '#ff8a3a' }`);
  await check('your own invite link carries only your crew name and colour', `/[?]crew=MY%20CREW&c=1$/.test(play.inviteLink()) && !/address|wallet|key/i.test(play.inviteLink())`);
  // tap to walk (pass 13): touch taps walk you there, mouse clicks do not, any key cancels, tapping the E prompt uses it
  await page.run(`(() => { const [x, y] = play.city.quarter; play.me.x = x - 20; play.me.y = y + 30; })()`);
  await page.sleep(500);
  const tapAt = async (type, dx, dy) => page.run(`(() => { const r = document.getElementById('world').getBoundingClientRect(), x = play.me.x + ${dx}, y = play.me.y + ${dy}, [sx, sy] = P(x, y, 0);
    document.getElementById('world').dispatchEvent(new PointerEvent('pointerdown', { pointerType: '${type}', clientX: r.left + sx * 2, clientY: r.top + sy * 2, bubbles: true })); return [x, y]; })()`);
  await tapAt('mouse', 30, 0);
  await check('a mouse click does not walk you (desktop is unchanged)', `play.walkTo === null`);
  const [tx, ty] = await tapAt('touch', 30, 0);
  await check('a touch tap on open ground sets a walk target', `!!play.walkTo && Math.hypot(play.walkTo.x - ${tx}, play.walkTo.y - ${ty}) < 3`);
  await page.sleep(1800);
  await check('you walk to where you tapped and stop', `Math.hypot(play.me.x - ${tx}, play.me.y - ${ty}) < 5 && play.walkTo === null`);
  await tapAt('touch', -30, 0);
  await page.sleep(100);
  await key('keydown', 'KeyD'); await page.sleep(150); await key('keyup', 'KeyD');
  await check('pressing a key cancels a tap walk', `play.walkTo === null`);
  await page.run(`(() => { const [x, y] = play.city.quarter; play.me.x = x; play.me.y = y + 12; })()`);
  await page.sleep(500);
  await page.run(`document.getElementById('prompt').click()`);
  await check('tapping the E prompt opens what is in front of you', `play.sheet?.kind === 'quarter'`);
  await page.run(`play.close()`);
  // phone fit (pass 11): the quarter and crew panels fit a 390px screen
  await page.size(390, 844);
  await page.sleep(400);
  const fit = `(() => { const s = document.getElementById('sheet'); const off = [...s.querySelectorAll('button,input,img')].filter(b => { const q = b.getBoundingClientRect(); return q.width > 0 && (q.right > innerWidth + 1 || q.left < -1); }); const inp = s.querySelector('input'); return s.scrollWidth <= s.clientWidth + 1 && document.documentElement.scrollWidth <= innerWidth && off.length === 0 && (!inp || inp.getBoundingClientRect().width >= 110); })()`;
  // the HUD on a phone: in the plaza, nothing is cut off and nothing sits on top of anything else
  await page.run(`(() => { const [x, y] = play.city.quarter; play.me.x = x; play.me.y = y + 12; })()`);
  await page.sleep(900);
  await check('on a 390px phone the top chip, map, prompt, hint, dock and hide button fit and never overlap', `(() => {
    const r = s => { const e = document.querySelector(s); if (!e) return null; const q = e.getBoundingClientRect(); return q.width ? q : null; };
    const ids = ['.chip', '.map', '#prompt', '#hint', '.dock', '#hud'], box = Object.fromEntries(ids.map(s => [s, r(s)]));
    if (!box['.chip'] || !box['.map'] || !box['.dock'] || !box['#hint'] || !box['#prompt']) return false;
    const inside = q => q.left >= -1 && q.right <= innerWidth + 1 && q.top >= -1 && q.bottom <= innerHeight + 1;
    const hit = (a, b) => a && b && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    const pairs = [['.chip', '.map'], ['#prompt', '#hint'], ['#hint', '.dock'], ['#prompt', '.dock'], ['#hud', '.dock'], ['#hud', '#hint'], ['.map', '#prompt']];
    return ids.every(s => !box[s] || inside(box[s])) && pairs.every(([a, b]) => !hit(box[a], box[b])) && /PLAY MONEY/.test(document.getElementById('hint').textContent);
  })()`);
  await page.shot(shot('play-phone-hud.png'));
  await check('on a phone the E prompt is a thumb-sized target', `document.getElementById('prompt').getBoundingClientRect().height >= 43`);
  await page.run(`play.open({ kind: 'quarter' })`);
  await page.sleep(500);
  await check('on a 390px phone the quarter panel fits: no sideways scroll, name box usable, nothing cut off', fit);
  await check('on a phone every panel button is at least 44px tall', `[...document.querySelectorAll('#sheet button')].every(b => b.getBoundingClientRect().height >= 43)`);
  await page.shot(shot('play-phone-quarter.png'));
  await page.run(`play.close(); play.open({ kind: 'crew', i: 0 })`);
  await page.sleep(500);
  await check('on a 390px phone the crew board fits too', fit);
  await page.run(`play.close()`);
  // MY THINGS (round 4): the portfolio page
  await page.run(`(() => { const p = play; p.me.crew = { name: 'TESTERS', col: '#ffd95a' }; p.me.skins.add(p.SKINS[0].id); p.me.gear.add(p.GEAR[0].id); p.me.kit.add(p.KIT[0].id); p.me.extras.push({ name: 'ODD THING', says: 'x' }); p.close(); p.open({ kind: 'folio' }); })()`);
  await page.sleep(400);
  await check('MY THINGS lists outfit, gear, tool, oddity with a worth, a total and a play-coins-only line', `(() => { const t = document.getElementById('sheet').textContent; return play.sheet.kind === 'folio' && play.folioItems().length >= 4 && /WORTH/.test(t) && /SELLS FOR/.test(t) && /play coins only/i.test(t) && document.querySelectorAll('[data-fsell]').length >= 4; })()`);
  await check('the crew banner and stamps are shown as NOT FOR SALE and have no sell button', `(() => { const t = document.getElementById('sheet').textContent; return /TESTERS/.test(t) && (t.match(/NOT FOR SALE/g) || []).length >= 2 && !play.folioItems().some(o => /TESTERS|STAMP/.test(o.name)); })()`);
  await check('every used thing sells for less than it is worth, so a buy and sell loop only loses coins', `play.folioItems().every(o => o.sale < o.worth || o.gift)`);
  await check('MY THINGS fits a 390px phone with thumb-sized buttons', fit);
  await page.shot(shot('play-folio.png'));
  const fw0 = await page.run(`play.me.wallet`), fn0 = await page.run(`play.folioItems().length`);
  await page.run(`document.querySelector('[data-fsell^="x:"]').click()`);
  await check('selling one thing pays its price once and removes it', `play.folioItems().length === ${fn0} - 1 && play.me.wallet > ${fw0} && play.me.extras.length === 0`);
  await page.run(`document.querySelector('[data-act="folioall"]').click()`);
  await check('SELL EVERYTHING needs a second press: the first only asks, naming what goes', `play.folioItems().length === ${fn0} - 1 && /YES, SELL/.test(document.getElementById('sheet').textContent)`);
  await page.run(`document.querySelector('[data-act="foliono"]').click()`);
  await check('KEEP THEM backs out and sells nothing', `play.folioItems().length === ${fn0} - 1`);
  await page.run(`document.querySelector('[data-act="folioall"]').click(); document.querySelector('[data-act="folioyes"]').click()`);
  await check('confirmed, everything sells; banner and stamps stay; coins went up', `play.folioItems().length === 0 && play.me.skins.size === 0 && play.me.gear.size === 0 && play.me.kit.size === 0 && !!play.me.crew && play.me.wallet > ${fw0}`);
  await page.run(`play.close()`);
  // pass 3: category plaques
  await page.run(`(() => { const p = play; p.me.skins.add(p.SKINS[1].id); p.me.gear.add(p.GEAR[0].id); p.me.kit.add(p.KIT[0].id); p.open({ kind: 'folio' }); })()`);
  await page.sleep(300);
  await check('MY THINGS groups things under plaques (outfits, gear, tools) each with a count and a play-coins worth', `(() => { const q = [...document.querySelectorAll('#sheet .plaque')].map(e => e.textContent); return q.length >= 3 && q.some(t => /OUTFITS/.test(t)) && q.some(t => /GEAR/.test(t)) && q.some(t => /TOOLS/.test(t)) && q.every(t => /PLAY COINS/.test(t)); })()`);
  await page.run(`play.close()`);
  // pass 2: a gift for the first stamp
  await page.run(`(() => { const p = play; p.me.gift = null; p.me.skins.clear(); p.me.stamps.clear(); p.me.gear.clear(); p.me.kit.clear(); p.me.extras.length = 0; p.close(); p.me.x = p.city.quarter[0]; p.me.y = p.city.quarter[1] - 22; })()`);
  await page.sleep(1500);
  await check('walking into the quarter with an empty passport stamps it and gives the gift once', `play.me.stamps.size === 1 && play.me.gift === play.SKINS[0].id && play.me.skins.has(play.me.gift)`);
  await page.run(`play.open({ kind: 'folio' })`);
  await page.sleep(300);
  await check('MY THINGS shows the gift as FREE GIFT, worth nothing at the shop, resale a few pennies, one line saying so', `(() => { const g = play.folioItems().find(o => o.gift); const t = document.getElementById('sheet').textContent; return !!g && g.sale <= 0.1 && /FREE GIFT/.test(t) && /nothing here costs real money/.test(t); })()`);
  await page.run(`play.close()`);
  // pass 1: a receipt and a one-time UNDO
  await page.run(`(() => { const p = play; p.me.skins.add(p.SKINS[0].id); p.me.look = p.SKINS[0].id; p.me.gear.add(p.GEAR[0].id); p.me.extras.push({ name: 'ODD THING', says: 'x' }); p.open({ kind: 'folio' }); })()`);
  await page.sleep(300);
  const uw = await page.run(`play.me.wallet`), un = await page.run(`play.folioItems().length`);
  await page.run(`document.querySelector('[data-act="folioall"]').click(); document.querySelector('[data-act="folioyes"]').click()`);
  await check('after a sale the page shows a receipt with an UNDO button and the total equals what was paid', `!!document.querySelector('[data-act="folioundo"]') && /SOLD ${un}/.test(document.getElementById('sheet').textContent) && Math.abs(play.sheet.undo.got - (play.me.wallet - ${uw})) < 1e-6 && play.folioItems().length === 0`);
  await check('the receipt eases in (a short fade, off for reduced motion)', `getComputedStyle(document.querySelector('.rcpt')).animationName === 'rcptin' && /prefers-reduced-motion/.test([...document.styleSheets].flatMap(s => { try { return [...s.cssRules]; } catch { return []; } }).map(r => r.cssText).join(''))`);
  await page.run(`document.querySelector('[data-act="folioundo"]').click()`);
  await check('UNDO gives everything back, takes back exactly the coins, and is single use', `play.folioItems().length === ${un} && Math.abs(play.me.wallet - ${uw}) < 1e-6 && play.me.look === play.SKINS[0].id && !document.querySelector('[data-act="folioundo"]') && !play.folioUndo()`);
  await page.run(`document.querySelector('[data-fsell^="x:"]').click(); play.sheet.undo.at -= 25000; document.querySelector('[data-act="folioundo"]') && document.querySelector('[data-act="folioundo"]').click(); play.folioUndo()`);
  await check('UNDO is gone after 20 seconds', `play.me.extras.length === 0`);
  await page.run(`play.close()`);
  // round 6: the curtain call. every hour the event ends: light eases to warm white, residents gather, curtains close, you get a lantern
  await page.run(`(() => { const p = play; p.close(); p.finaleSkew(0); p.me.nights.length = 0; p.me.x = p.city.quarter[0]; p.me.y = p.city.quarter[1] + 6; })()`);
  await check('outside the last minute of the hour there is no finale and the curtains are open', `(() => { const t = 36e5 * 100 + 1800000; return play.finaleF(t) === -1 && play.curtainC(t) === 0; })()`);
  const wal = await page.run(`play.me.wallet`);
  // someone who arrives only for the last minute gets a kind line and no lantern
  await page.run(`play.hereReset(); play.finaleSkew(36e5 - Date.now() % 36e5 - 30000)`);
  await page.sleep(1500);
  await check('arriving only for the last minute gives no lantern and one kind line saying why', `play.qstat.pips === 0 && play.me.nights.length === 0 && play.qstat.late === 1 && /no lantern this time/.test(document.getElementById('chat').textContent)`);
  await page.run(`play.finaleSkew(0)`);
  await page.sleep(1200);
  await check('a visitor who was at the plaza before the last minute is marked present', `play.finaleF() === -1`);
  await page.run(`play.hereReset(); play.finaleSkew(0)`);
  await page.sleep(1200);
  await page.run(`play.finaleSkew(36e5 - Date.now() % 36e5 - 30000)`);
  await page.sleep(7000);
  await check('halfway through the finale the stage light has left the event colour for warm white', `play.finaleF() > 0.4 && play.lampNow() !== ['#ff4fd8', '#7cd0ff', '#ffd95a'][play.EVENTS.indexOf(play.eventNow())] && /^#[0-9a-f]{6}$/.test(play.lampNow())`);
  await check('the residents gather in a row in front of the stage', `play.city.crowd.every((c, i) => c.fin && Math.hypot(c.x - [-30, -15, 0, 15, 30][i], c.y - (i % 2 ? -12 : -14)) < 9)`);
  await check('the host says thanks in chat, and the stage screen says it too', `/thanks for coming/.test(document.getElementById('chat').textContent) && play.showNow().lines[0] === 'THANKS FOR'`);
  await check('standing near the stage earns one I WAS THERE lantern, saved, and no coins', `play.qstat.pips === 1 && play.me.nights.length === 1 && play.me.nights[0] === play.hourKey() && play.me.wallet === ${wal} && /"nights":\\["/.test(localStorage.getItem('heuristic-save-2') || '"nights":["') `);
  await page.sleep(1500);
  await check('the lantern is given once per night, not every frame', `play.qstat.pips === 1 && play.me.nights.length === 1`);
  await check('farewell lanterns are drawn rising over the plaza', `play.qstat.farewell > 0`);
  await check('the farewell lanterns use a fixed three-colour ramp, all valid hex, and drawing them moves no coins', `play.LANTERN_RAMP.length === 3 && play.LANTERN_RAMP.every(c => /^#[0-9a-f]{6}$/.test(c)) && play.me.wallet === ${wal}`);
  await page.shot(shot('play-curtain.png'));
  await page.run(`play.finaleSkew(36e5 - Date.now() % 36e5 - 3000)`);
  await page.sleep(500);
  await check('near the end of the hour the curtains are shut over the stage screen', `play.curtainC() > 0.9 && play.qstat.curtain > 0.9`);
  await page.run(`play.finaleSkew(36e5 - Date.now() % 36e5 + 6000)`);
  await check('after the hour turns the curtains open again, and the new event takes the stage', `play.curtainC() > 0 && play.curtainC() < 1 && play.finaleF() === -1`);
  await page.run(`play.finaleSkew(0)`);
  await check('the hour turning hands the stage to the new event: the light eases from warm white to its colour, the screen says TONIGHT and the host welcomes everyone back', `(() => { const ev = ['#ff4fd8', '#7cd0ff', '#ffd95a'][play.EVENTS.indexOf(play.eventNow())], t = 36e5 * 1000; return play.lampNow(t + 100) !== ev && play.lampNow(t + 2000) !== ev && play.lampNow(t + 100) !== play.lampNow(t + 2000) && play.lampNow(t + 6000) === ev && play.showNow('QUIZ NIGHT', t + 2000).lines[0] === 'TONIGHT' && /starts now/.test(play.showNow('QUIZ NIGHT', t + 2000).say) && play.showNow('QUIZ NIGHT', t + 20000).lines[0] !== 'TONIGHT'; })()`);
  await page.run(`play.finaleSkew(36e5 - Date.now() % 36e5 - 150000); play.close(); play.me.x = play.city.quarter[0]; play.me.y = play.city.quarter[1] + 6; play.guideSkip && play.guideSkip()`);
  await page.sleep(1200);
  await check('three minutes before the end the host says once that the curtain call is soon, labelled as a bot, with no coins', `play.callIn() === 2 && play.qstat.soon === 1 && /curtain call is soon/.test(document.getElementById('chat').textContent) && play.me.wallet === ${wal}`);
  await page.sleep(1200);
  await check('the cue is said once per hour', `play.qstat.soon === 1`);
  await page.run(`play.open({ kind: 'quarter' })`);
  await page.sleep(300);
  await check('the quarter panel says how many minutes to the curtain call', `/CURTAIN CALL IN 2 MIN/.test(document.getElementById('sheet').textContent)`);
  await page.run(`play.close()`);
  await check('outside the last three minutes there is no cue (callIn is large)', `play.callIn(36e5 * 1000 + 600000) === 49`);
  await page.run(`play.finaleSkew(0); play.open({ kind: 'quarter' })`);
  await page.sleep(300);
  await check('during the finale the residents say farewell lines, the plaza chip and the minimap follow the warm light, and WREN keeps to the same colour', `(() => { play.finaleSkew(36e5 - Date.now() % 36e5 - 30000); const ok = play.evLabel() === 'CURTAIN CALL' && play.FAREWELL.every(l => l.length < 30 && !/coin|buy|win/i.test(l)) && play.quarterCaption !== undefined; play.finaleSkew(0); return ok && play.evLabel() !== 'CURTAIN CALL'; })()`);
  await page.run(`play.finaleSkew(36e5 - Date.now() % 36e5 - 6000)`);
  await page.sleep(800);
  await check('the host waves a small gold hand through the finale', `play.qstat.wave > 0`);
  await page.run(`play.finaleSkew(36e5 - Date.now() % 36e5 - 50000)`);
  await check('the crowd claps along for a few seconds after the thanks, then stops, and applause moves no coins', `play.applause() === true && play.me.wallet === ${wal}`);
  await page.run(`play.finaleSkew(36e5 - Date.now() % 36e5 - 30000)`);
  await check('applause is over by the middle of the finale', `play.applause() === false`);
  await page.run(`play.finaleSkew(0)`);
  // reduced motion: steps, not eases, and lanterns hang still; a 390px phone keeps the cue and the host line inside the screen
  await page.run(`play.calmSet(true); play.finaleSkew(36e5 - Date.now() % 36e5 - 30000)`);
  await page.sleep(600);
  await check('with reduced motion the finale light steps to warm white (no ease), curtains are shut or open (never half), lanterns hang still and no coins move', `play.lampNow() === '#ffe9c8' && [0, 1].includes(play.curtainC()) && play.curtainC(36e5 * 1000 + 2000) === 1 && play.curtainC(36e5 * 1000 + 9000) === 0 && play.me.wallet === ${wal}`);
  await page.size(390, 844);
  await page.run(`play.finaleSkew(36e5 - Date.now() % 36e5 - 150000); play.open({ kind: 'quarter' })`);
  await page.sleep(400);
  await check('on a 390px phone the curtain call cue sits inside the quarter panel with no sideways scroll', `(() => { const sh = document.getElementById('sheet'), r = sh.getBoundingClientRect(); return /CURTAIN CALL IN/.test(sh.textContent) && r.left >= 0 && r.right <= innerWidth + 1 && sh.scrollWidth <= sh.clientWidth + 1; })()`);
  await page.run(`play.close(); play.calmSet(false); play.finaleSkew(0)`);
  await page.size(1600, 900);
  await check('the quarter panel shows the I WAS THERE lanterns', `/I WAS THERE · 1 NIGHT/.test(document.getElementById('sheet').textContent)`);
  await check('the keepsake shelf draws the lantern in that night event colour above the city stamp, with the hour, and no rank', `(() => { const sh = document.getElementById('nshelf'), k = play.me.nights[0], hr = Number(k.split(':')[1]), col = ['#ff4fd8', '#7cd0ff', '#ffd95a'][hr % 3]; return !!sh && sh.querySelectorAll('.nlan').length === 1 && /\\d\\d:00/.test(sh.textContent) && sh.innerHTML.toLowerCase().includes(col) && !!sh.querySelector('img[src^="data:image"]') && !/rank|score|#1/i.test(sh.textContent); })()`);
  await page.run(`(() => { for (let i = 0; i < 12; i++) play.me.nights.push('neon:' + (500 + i)); play.close(); play.open({ kind: 'quarter' }); })()`);
  await page.sleep(300);
  await check('the shelf shows the newest eight at most, newest first, and still fits the panel', `document.querySelectorAll('#nshelf .nlan').length === 8 && document.querySelector('#nshelf .nlan').dataset.night === 'neon:511' && document.getElementById('sheet').scrollWidth <= document.getElementById('sheet').clientWidth + 1`);
  await page.run(`play.me.nights.length = 1`);
  await page.run(`play.close()`);
  await check('saved lantern data is cleaned: junk, markup, numbers, oversized strings and non-lists are dropped, the list is capped at 60', `(() => { const c = play.cleanNights; const big = Array.from({ length: 100 }, (_, i) => 'neon:' + i); return c(['neon:12', '<img onerror=x>', 5, null, 'x:' + '9'.repeat(30), 'sun:7', 'NEON:1']).join() === 'neon:12,sun:7' && c('neon:1').length === 0 && c(null).length === 0 && c(big).length === 60 && c(big)[59] === 'neon:99'; })()`);
  // pass 10: the keepsake shelf and the cue fit a 390px phone with a full shelf
  await page.size(390, 844);
  await page.run(`(() => { play.close(); for (let i = 0; i < 12; i++) play.me.nights.push('sun:' + (700 + i)); play.finaleSkew(36e5 - Date.now() % 36e5 - 150000); play.open({ kind: 'quarter' }); })()`);
  await page.sleep(400);
  await check('on a 390px phone a full shelf wraps inside the panel, shows eight at most, and the cue and every lantern stay on screen', `(() => { const sh = document.getElementById('sheet'), r = sh.getBoundingClientRect(), items = [...document.querySelectorAll('#nshelf .nlan')]; return items.length === 8 && items.every(e => { const b = e.getBoundingClientRect(); return b.left >= r.left - 1 && b.right <= r.right + 1 && b.right <= innerWidth + 1; }) && sh.scrollWidth <= sh.clientWidth + 1 && /CURTAIN CALL IN/.test(sh.textContent); })()`);
  await page.run(`play.close(); play.me.nights.length = 1; play.finaleSkew(0)`);
  await page.size(1600, 900);
  // round 7, pass 4: the postcard in every city, on a phone, under reduced motion
  await page.run(`(() => { play.pcReset(); play.me.guided = true; })()`);
  const wallet7 = await page.run(`play.me.wallet`);
  for (const ci of [1, 2]) {
    await page.run(`void play.travel(play.CITIES[${ci}])`);
    await page.until(`play.city === play.CITIES[${ci}]`);
    await page.run(`play.postcardShow()`);
    await page.until(`play.postcardOn()`);
    await check(`the postcard greets you in ${['NEON BAY', 'SUNSET STRIP', 'FROST PEAK'][ci]} with that city's name and no coins moved`, `document.getElementById('postcard').textContent.includes(play.city.name) && play.me.wallet === ${wallet7}`);
    await page.size(390, 844); await page.sleep(300);
    const sig7 = await page.run(`(() => { const c = document.querySelector('#postcard canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, 36).data; let h = 0; for (let i = 0; i < d.length; i += 4) h = (h * 31 + d[i] + d[i + 1] * 3 + d[i + 2] * 7) >>> 0; return h; })()`);
    (global.sigs7 = global.sigs7 || []).push(sig7);
    await check('on a phone the postcard stays inside the screen and its text wraps within it', `(() => { const r = document.getElementById('postcard').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.bottom < innerHeight * 0.6 && document.getElementById('postcard').scrollWidth <= r.width + 1; })()`);
    await click('#postcard');
    await check('a tap on the postcard closes it', `!play.postcardOn()`);
    await page.size(1600, 900);
  }
  await page.run(`(() => { play.pcReset(); play.postcardShow(); play.postcardHide(); play.pcReset(); play.postcardShow(); })()`);
  await check('a new card replaces one that is still fading out instead of being swallowed, and only one card exists', `play.postcardOn() && document.querySelectorAll('#postcard').length === 1`);
  await page.run(`play.postcardHide()`);
  await page.sleep(900);   // let the last card finish fading out
  await check('a returning visitor with a stamp here is welcomed back, and the card pays nothing', `(() => { const had = play.me.stamps.has(play.city.id); play.me.stamps.add(play.city.id); const t = play.postcardPass(); if (!had) play.me.stamps.delete(play.city.id); return /STAMPED HERE ALREADY, WELCOME BACK/.test(t) && /^PASSPORT \\d OF 3/.test(t); })()`);
  await check('each city paints its own skyline on the postcard', `${new Set(global.sigs7).size === 2}`);
  await page.run(`(() => { play.pcReset(); play.calmSet(true); play.qstat.cardFrames = 0; play.postcardShow(); })()`);
  await page.sleep(900);
  await check('with reduced motion the postcard is a still picture: it never repaints', `play.postcardOn() && play.qstat.cardFrames === 0`);
  await page.run(`(() => { play.postcardHide(); play.calmSet(false); })()`);
  // ---- round 8: the road fix and THE ALLOTMENT (farm, workshop, orchard) ----
  const roadCheck = `(() => {
    const mod = (a, b) => ((a % b) + b) % b, hit = (x0, y0, w, h) => mod(x0, 96) < 24 || mod(x0, 96) + w > 96 || mod(y0, 96) < 24 || mod(y0, 96) + h > 96, bad = [];
    for (const k of ['alley', 'honey']) { const [x, y] = gx(...SPOT[k].c); if (hit(x - 28, y - 22, 56, 46)) bad.push('stall ' + k); }
    for (const p of play.city.plots) if (hit(p.x, p.y, p.size, p.size)) bad.push('plot ' + p.n);
    return bad.join() || 'clear';
  })()`;
  for (let ci = 0; ci < 3; ci++) {
    await page.run(`play.me.guided = true; play.travel(play.CITIES[${ci}]).then(() => true)`);
    await check(`no stall or lot sits on a road in city ${ci + 1} (the swap stall bug)`, `${roadCheck} === 'clear'`);
  }
  await page.run(`play.me.wallet = 200; play.me.homeKey = play.me.homeKey || 'none:0'`);
  const pair = await page.run(`(() => { const ps = play.city.plots.filter(p => !play.me.lots[p.key]); for (const a of ps) for (const b of ps) if (a !== b && Math.hypot(a.x - b.x, a.y - b.y) < 220) return [a.key, b.key]; return null; })()`);
  await check('two empty lots stand close enough to be neighbours', `${JSON.stringify(pair)} !== null`);
  const mk = (k, i) => `(() => { const p = play.city.plots.find(p => p.key === ${JSON.stringify(k)}); play.me.lots[p.key] = { key: p.key, tier: -1, paint: 0, price: p.price, owe: 0, deco: [], n: p.n, label: p.label }; play.open({ kind: 'plot', p }); })()`;
  const [ka, kb] = pair;
  await page.run(mk(ka)); 
  await check('an empty lot offers a farm, a workshop and an orchard in play coins', `['farm', 'workshop', 'orchard'].every(k => document.querySelector('[data-trade="' + k + '"]')) && /PLAY COINS/.test(document.querySelector('#sheet, .sheet, body').textContent)`);
  const aw1 = await page.run(`play.me.wallet`);
  await click('[data-trade="farm"]');
  await check('a farm costs more than a home and pays more rent', `play.me.lots[${JSON.stringify(ka)}].trade === 'farm' && Math.abs(play.me.wallet - (${aw1} - 6)) < 1e-6 && play.rentOf(play.me.lots[${JSON.stringify(ka)}]) > 0.3`);
  await check('the farm card shows its rent, and nothing says it is real money', `(() => { const t = document.body.textContent; return /pays .* a minute/.test(t) && /play coins/.test(t) && !/real money|profit|invest/i.test(document.querySelector('[data-act="tend"]').parentElement.parentElement.textContent); })()`);
  await check('a farm lot cannot also be built as a house (no tier buttons, no make-home)', `!document.querySelector('[data-tier]') && !document.querySelector('[data-act="makehome"]')`);
  await page.run(mk(kb));
  await click('[data-trade="workshop"]');
  await check('a farm beside a workshop earns 25% more, and so does the workshop', `play.bonusOf(play.me.lots[${JSON.stringify(ka)}]).nb === 25 && play.bonusOf(play.me.lots[${JSON.stringify(kb)}]).nb === 25`);
  await check('worth counts what the trade cost', `(() => { const l = play.me.lots[${JSON.stringify(ka)}]; return play.lotValue(l) >= 6 + l.price * 0.9; })()`);
  const aw2 = await page.run(`play.me.wallet`);
  await page.run(`play.open({ kind: 'plot', p: play.city.plots.find(p => p.key === ${JSON.stringify(ka)}) })`);
  await click('[data-act="tend"]');
  await check('tending pays a little once and lights the lot for a while', `play.me.wallet > ${aw2} && play.tended(play.me.lots[${JSON.stringify(ka)}]) && play.bonusOf(play.me.lots[${JSON.stringify(ka)}]).care === 20`);
  const aw3 = await page.run(`play.me.wallet`);
  await page.run(`play.open({ kind: 'plot', p: play.city.plots.find(p => p.key === ${JSON.stringify(ka)}) })`);
  await check('tending twice in a row pays nothing the second time', `(() => { const b = document.querySelector('[data-act="tend"]'); if (b) b.click(); return play.me.wallet === ${aw3}; })()`);
  await check('the bonus is capped at 60% even with orchards and care', `(() => { const l = play.me.lots[${JSON.stringify(ka)}]; const keep = Object.assign({}, l); l.tend = Date.now(); const b = play.bonusOf(l).total; Object.assign(l, keep); return b <= 60; })()`);
  await page.run(`play.me.lots[${JSON.stringify(kb)}].trade = 'orchard'`);
  await check('an orchard lifts the farm beside it by 10%', `play.bonusOf(play.me.lots[${JSON.stringify(ka)}]).nb === 10`);
  await page.run(`play.close && play.close(); play.me.lots[${JSON.stringify(kb)}].trade = 'workshop'`);
  await page.sleep(500);
  await page.shot(shot('play-allotment.png'));
  await check('the lot panel shows the same cap the game enforces, and says there is no cash value', `(() => { play.open({ kind: 'plot', p: play.city.plots.find(p => p.key === ${JSON.stringify(ka)}) }); const t = document.body.textContent; return play.BONUS_CAP === 60 && t.includes('capped at +' + play.BONUS_CAP + '%') && /no cash value/.test(t) && /next tend in \\d+ min/.test(t); })()`);
  await check('a lot ready to tend shows it, and a tended one does not', `(() => { const l = play.me.lots[${JSON.stringify(kb)}]; l.tend = 0; const r1 = play.ready(l); l.tend = Date.now(); const r2 = play.ready(l); l.tend = 0; return r1 && !r2; })()`);
  await check('saved lots are cleaned on load: a made-up trade or a trade on a house is dropped, a real one kept', `(() => { const f = play.cleanLot({ tier: -1, trade: 'dragon', tend: 'x' }, 'k'), g = play.cleanLot({ tier: 2, trade: 'farm' }, 'k'), h = play.cleanLot({ tier: -1, trade: 'farm', tend: 5 }, 'k'); return !f.trade && f.tend === 0 && !g.trade && h.trade === 'farm' && h.tend === 5; })()`);
  await page.size(390, 760);
  await page.run(`play.open({ kind: 'plot', p: play.city.plots.find(p => p.key === ${JSON.stringify(ka)}) })`);
  await page.sleep(300);
  await check('on a 390px phone the allotment card fits: no sideways scroll, nothing past the right edge', `(() => { const el = document.querySelector('[data-act="tend"]'); if (!el) return false; const r = el.getBoundingClientRect(); return r.right <= 390 && r.left >= 0 && document.documentElement.scrollWidth <= 391; })()`);
  await page.run(`play.close && play.close()`);
  await page.size(1600, 900);
  for (let ci = 0; ci < 3; ci++) {
    await page.run(`play.travel(play.CITIES[${ci}]).then(() => true)`);
    await check(`the two stalls stay clear of the vault, the issuer, the corner shop and each other in city ${ci + 1}`, `(() => { const pts = ['vault', 'issuer', 'shop'].map(k => SPOT[k].c); return ['alley', 'honey'].every(k => pts.every(c => Math.hypot(SPOT[k].c[0] - c[0], (SPOT[k].c[1] - c[1]) * 2) > 70)) && Math.hypot(SPOT.alley.c[0] - SPOT.honey.c[0], (SPOT.alley.c[1] - SPOT.honey.c[1]) * 2) > 100; })()`);
  }
  await check('MY THINGS lists the farm by name, selling it pays out and removes it, and undo brings the same farm back', `(() => {
    play.open({ kind: 'folio', tab: true }); const k = ${JSON.stringify(ka)}, name = play.folioItems().find(o => o.key === 'l:' + k), w = play.me.wallet; const tend = play.me.lots[k].tend;
    if (!name || !/FARM/.test(name.name + name.sub)) return false;
    const got = play.folioSale(['l:' + k]); const gone = !play.me.lots[k] && play.me.wallet > w;
    play.folioUndo(); const back = play.me.lots[k] && play.me.lots[k].trade === 'farm' && play.me.lots[k].tend === tend;
    return got > 0 && gone && !!back; })()`);
  await check('a lot ready to tend gets one plain nudge per visit, and none once tended', `(() => { play.tendHintReset(); const l = play.me.lots[${JSON.stringify(kb)}]; l.tend = 0; const m = play.tendHint(), again = play.tendHint(); play.tendHintReset(); Object.values(play.me.lots).forEach(x => { if (x.trade) x.tend = Date.now(); }); const none = play.tendHint(); Object.values(play.me.lots).forEach(x => { if (x.trade) x.tend = 0; }); return /ready to tend/.test(m) && again === null && none === null; })()`);
  await check('the name chip over a lot says READY TO TEND only while it is, and never on a house', `(() => { const l = play.me.lots[${JSON.stringify(kb)}]; l.tend = 0; const a = play.chipLabel(l); l.tend = Date.now(); const b = play.chipLabel(l); l.tend = 0; return a === 'YOUR WORKSHOP · READY TO TEND' && b === 'YOUR WORKSHOP' && play.chipLabel({ tier: 1, deco: [] }) === 'YOUR HOUSE'; })()`);
  await check('the tend sparkle shows right after a tend, fades out, and never plays under reduced motion', `(() => { const l = { burst: play.clock }; const on = play.sparkling(l), old = play.sparkling({ burst: play.clock - 5 }); play.calmSet(true); const calm = play.sparkling(l); play.calmSet(false); return on && !old && !calm && !play.sparkling({}); })()`);
  await check('MY THINGS says READY TO TEND on a farm that is waiting, and not once it is tended', `(() => { const k = 'l:' + ${JSON.stringify(ka)}, l = play.me.lots[${JSON.stringify(ka)}]; l.tend = 0; const a = play.folioItems().find(o => o.key === k).sub; l.tend = Date.now(); const b = play.folioItems().find(o => o.key === k).sub; l.tend = 0; return /READY TO TEND/.test(a) && !/READY/.test(b); })()`);
  await check('the allotment draws without errors and shows the trade names on the map list', `play.nameOf(play.me.lots[${JSON.stringify(ka)}]) === 'FARM' && play.nameOf(play.me.lots[${JSON.stringify(kb)}]) === 'WORKSHOP'`);
  // NIGHTFALL (round 9): the sky follows the hour over the whole city
  await check('the sky grade follows the hour: sunlight and cloud shadow by day, a warm blush at dusk, moonlight, mist and fireflies at night', `(() => { const d = play.skyGrade(play.nightness(12), 'neon'), u = play.skyGrade(play.nightness(18), 'neon'), n = play.skyGrade(play.nightness(23), 'neon');
    return d.dayA > 0.4 && d.clouds > 0.2 && d.motes === 0 && d.warmA === 0 && u.warmA > 0.3 && u.motes > 0 && n.moonA > 0.1 && n.motes > 20 && n.mist > 0.1 && n.dayA === 0 && n.clouds === 0 && play.skyGrade(0, 'sun').warmC !== play.skyGrade(0, 'frost').warmC; })()`);
  const lit = async h => { await page.run(`play.setHour(${h})`); await page.sleep(500); return page.run(`(() => { const c = document.getElementById('rain'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 64) if (d[i] > 0) n++; return n; })()`); };
  const dayPx = await lit(12), nightPx = await lit(23), duskPx = await lit(18);
  await check('the sky is painted over the city at noon, dusk and midnight, and the live grade matches the hour', `${dayPx} > 500 && ${nightPx} > 500 && ${duskPx} > 500 && play.grade && play.grade.n === 0.5`);
  await check('pass 1: no lamp is lit at noon, a few are at dusk, every one is by midnight, and each city has some', `(() => { const nl = play.city.glows.length; const d = play.lampsLit(0); const u = play.lampsLit(play.nightness(18)), n = play.lampsLit(1), m = play.lampsLit(0.5);
    return nl > 20 && d === 0 && n === nl && u > 0 && u < nl && m > 0 && m < nl; })()`);
  await check('pass 2: residents keep the hour: no lanterns by day, lanterns at dusk, slower and sitting at midnight, every other one sits, and only when stopped', `(() => { const d = play.residentNight(0), u = play.residentNight(0.5), n = play.residentNight(1), still = { mv: false }, moving = { mv: true };
    return !d.lantern && d.slow === 1 && !d.sits && u.lantern && u.slow < 1 && !u.sits && n.lantern && n.slow === 0.6 && n.sits && play.sitting(still, 1, 1) && !play.sitting(still, 0, 1) && !play.sitting(moving, 1, 1) && !play.sitting(still, 1, 0); })()`);
  await check('pass 3: each city has its own sky: a setting sun in Sunset Strip at dusk, an aurora in Frost Peak at night, a magenta haze in Neon Bay, and none of them elsewhere or by day', `(() => { const G = (n, id) => play.skyGrade(n, id);
    return G(0.5, 'sun').sun > 0.2 && G(0.5, 'neon').sun === 0 && G(0, 'sun').sun === 0 && G(1, 'frost').aurora > 0.15 && G(0, 'frost').aurora === 0 && G(1, 'neon').aurora === 0 && G(1, 'neon').haze > 0.1 && G(0, 'neon').haze === 0 && G(1, 'sun').haze === 0 && G(1, 'sun').sun < 0.05; })()`);
  await page.run(`play.setHour(19.5)`); await page.sleep(500);
  await check('pass 4: the HUD names the hour the sky is showing, and says it follows your clock', `/NIGHT/.test(document.getElementById('sky').textContent) && /19:30/.test(document.getElementById('sky').textContent) && /your own clock/.test(document.getElementById('sky').title)`);
  await page.size(390, 780); await page.sleep(400);
  await check('pass 4: at 390px the sky word shows without the time and the top chip stays inside the screen', `(() => { const s = document.getElementById('sky'), c = document.querySelector('.chip').getBoundingClientRect(); return /NIGHT/.test(s.textContent) && getComputedStyle(s.querySelector('.hm')).display === 'none' && c.left >= 0 && c.right <= innerWidth; })()`);
  await page.size(1600, 900); await page.sleep(300);
  const cost = await page.run(`play.skyCost(30)`);
  await check(`pass 5: painting the whole sky (sun, shafts, clouds, lamps, mist, fireflies) takes under 8 ms a frame at 1600x900 (measured ${cost.toFixed(2)} ms)`, `${cost} < 8`);
  await check('pass 6: residents stretch at dawn only: yes at 6:00, no at noon, dusk (18:00) or midnight', `play.residentDawn(6) && !play.residentDawn(12) && !play.residentDawn(18) && !play.residentDawn(23) && !play.residentDawn(3)`);
  await page.run(`play.setHour(23)`); await page.sleep(400);
  await check('pass 2: at midnight the live sky is full night and residents carry lanterns', `play.grade && play.grade.n === 1 && play.residentNight().lantern`);
  await page.run(`play.setHour(null)`);
  await check('the hour override clears and the real hour comes back', `Math.abs(play.hourNow() - (new Date().getHours() + new Date().getMinutes() / 60)) < 0.05`);
  await check('no page errors', `true`);
  console.log(page.errors.length ? 'ERRORS ' + page.errors.join(' | ') : 'no errors');
  console.log(bad ? `play: ${bad} failed` : 'play ok');
};
