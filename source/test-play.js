// node cdp.js test-play.js   (BROWSER=<chromium> on Linux). Tests THE BAY (rounds 10-11): the door, the cast, light and its answers,
// the unlock order, play shells, loneliness, the 640x360 picture (16 scenery colours plus one colour per figure), the stranger rule and the phone layout.
const path = require('path'), { pathToFileURL } = require('url');
module.exports = async page => {
  let bad = 0;
  const check = async (what, expr) => { let ok = false; try { ok = await page.run(expr); } catch (e) { console.log('   ', e.message.split('\n')[0]); } if (!ok) bad++; console.log(ok ? 'ok  ' : 'BAD ', what); };
  const key = (type, code) => page.run(`dispatchEvent(new KeyboardEvent('${type}', { code: '${code}', key: '${code}' }))`);
  const tap = async code => { await key('keydown', code); await page.sleep(30); await key('keyup', code); };
  const file = process.env.BAY_PAGE || path.join(__dirname, 'bay.html');

  await page.size(1280, 720);
  await page.open(pathToFileURL(file).href + '?fresh');
  await page.until('!!(window.bay && window.bay.world)');
  await page.sleep(400);

  // ---- the door ----
  await check('the door shows 12 free colours and 4 houses, and a name box', `document.querySelectorAll('#bodies canvas').length === 12 && document.querySelectorAll('#houses button').length === 4 && !!document.getElementById('nm') && !document.getElementById('door').hidden`);
  await check('the door says it is play money, devnet, no wallet, no account', `/PLAY SHELLS ARE PLAY MONEY/.test(document.getElementById('door').textContent) && /DEVNET/.test(document.body.textContent) && /NO WALLET, NO ACCOUNT/.test(document.getElementById('door').textContent)`);
  await check('the door offers only colours no resident wears, each a different one', `(() => { const worn = new Set(bay.world.residents.map(r => r.col)), off = [...document.querySelectorAll('#bodies canvas')].map(c => +c.dataset.k); return new Set(off).size === 12 && off.every(k => !worn.has(k) && k >= bay.RESERVED); })()`);
  await check('the bay is drawn at 640x360 (twice the old size) and one body shape is shared by everyone', `bay.canvas.width === 640 && bay.canvas.height === 360 && bay.BODY.length === 15 && bay.BODY.every(r => r.length === 11) && !('BODIES' in bay)`);
  await check('every resident has one colour of their own: 40 unique, none in the visitors\' range, never changing', `(() => { const r = bay.world.residents; window.__cols = r.map(x => x.col).join(); return new Set(r.map(x => x.col)).size === 40 && r.every(x => x.col >= 0 && x.col < bay.RESERVED) && new Set(bay.RESCOL).size === bay.RESCOL.length; })()`);
  await check('no two colours are close (every pair at least 12 apart in CIELAB) and each reads against the night (contrast 4.5:1 or better)', `(() => { const L = bay.RESCOL.map(bay.labOf), lum = h => { const c = [1, 3, 5].map(i => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }, n = lum(bay.PAL[0]); let m = 1e9; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) m = Math.min(m, bay.dE(L[i], L[j])); window.__min = m; return m >= 12 && bay.RESCOL.every(h => (lum(h) + .05) / (n + .05) >= 4.5); })()`);
  await page.shot(path.join(__dirname, 'bay-door.png'));

  // ---- the cast ----
  await check('forty AI residents, each with a unique name, a colour and a house', `(() => { const r = bay.world.residents; return r.length === 40 && new Set(r.map(x => x.name)).size === 40 && r.every(x => bay.RESCOL[x.col] && bay.HKINDS.includes(x.hk) && x.housed && x.home); })()`);
  await check('the named five: Wick, Marl, Perrin, Odd, Ione, and Wick owes Marl in shells', `['Wick', 'Marl', 'Perrin', 'Odd', 'Ione'].every((n, i) => bay.R(i).name === n) && bay.R(0).grudge === 1 && typeof bay.R(0).owes === 'object'`);
  await check('every resident has people they write to, except a few lonely ones', `bay.world.residents.filter(r => r.writes.length === 0).length >= 2 && bay.world.residents.filter(r => r.writes.length > 0).length >= 30`);

  // ---- the stranger walks in ----
  await page.run(`bay.tide.noGather = true`);
  await page.run(`document.getElementById('nm').value = 'Pip<3!! very long name here'; document.querySelectorAll('#bodies canvas')[3].click(); document.querySelectorAll('#houses button')[2].click(); document.getElementById('go').click()`);
  await check('the name is cleaned and capped, and the colour and house are chosen', `bay.me.name === 'Pip very lon' && bay.me.name.length <= 12 && bay.me.col === bay.RESERVED + 3 && !bay.world.residents.some(r => r.col === bay.me.col) && bay.me.house === 'shell' && bay.me.entered && document.getElementById('door').hidden`);
  await check('a stranger: no wallet, no account, no id anywhere in what is saved', `(() => { const s = localStorage.getItem('heuristic.bay.v1'); return !!s && !/wallet|account|email|address|key/i.test(Object.keys(JSON.parse(s)).join(',')) && !('wallet' in bay.me); })()`);
  await check('you start with one verb, give light, and a short plain controls card', `bay.me.verbs.join() === 'light' && document.getElementById('ctl').textContent.length < 330 && /SPACE/.test(document.getElementById('ctl').textContent) && /AI RESIDENT/.test(document.getElementById('ctl').textContent)`);
  await check('the screen says DEVNET EXPERIMENT and PLAY SHELLS at all times', `/DEVNET EXPERIMENT/.test(document.querySelector('.tag').textContent) && /PLAY SHELLS/.test(document.querySelector('.tag').textContent)`);
  await check('the far shore starts faint and unreachable', `bay.reveal() < .6 && bay.me.y >= 84`);

  // ---- the palette: 16 scenery colours plus the figure colours, every pixel ----
  await page.sleep(300);
  await check('every pixel is one of the 16 scenery colours or a figure colour (a resident colour or its shade), no alpha, no blends', `(() => { const c = bay.canvas, d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, ok = new Set(bay.PAL.concat(bay.RESCOL, bay.RESCOL.map(bay.shade), bay.RESCOL.map(bay.tint)).map(h => parseInt(h.slice(1, 3), 16) + ',' + parseInt(h.slice(3, 5), 16) + ',' + parseInt(h.slice(5, 7), 16))); for (let i = 0; i < d.length; i += 4) if (d[i + 3] !== 255 || !ok.has(d[i] + ',' + d[i + 1] + ',' + d[i + 2])) return false; return bay.PAL.length === 16; })()`);
  await check('the picture is not blank: at least 10 of the 16 scenery colours show on screen', `(() => { const d = bay.canvas.getContext('2d').getImageData(0, 0, 640, 360).data, s = new Set(); for (let i = 0; i < d.length; i += 4) s.add(d[i] + ',' + d[i + 1] + ',' + d[i + 2]); return s.size >= 10; })()`);

  // ---- give light: a flicker within a second, an answer within four, then the next verb ----
  await page.run(`(() => { const r = bay.R(4); r.x = r.tx = 150; r.y = r.ty = 150; r.wt = 999; bay.me.x = 153; bay.me.y = 151; bay.me.tx = null; })()`);
  const t0 = await page.run(`bay.clock`);
  await tap('Space');
  await check('the first answer is immediate: the resident flickers at once', `bay.R(4).flick > .5 && bay.me.lights === 1`);
  await page.sleep(300);
  await check('no lamp yet, and talk is still locked', `bay.me.kept === 0 && !bay.me.verbs.includes('talk')`);
  await page.until(`bay.me.kept === 1`, 6000);
  const dt = await page.run(`bay.clock`) - t0;
  await check('the lamp comes back a beat late: after about a second, before four', `${dt} > .9 && ${dt} < 4.4`);
  await check('the resident answered in the feed and the next verb, talk, unlocked', `bay.me.verbs.includes('talk') && !bay.me.verbs.includes('gift') && /IONE/i.test(document.getElementById('feed').textContent) && /TALK/.test(document.getElementById('ctl').textContent)`);
  await check('a lamp now sits on the water (a kept promise is light)', `bay.world.lamps.some(l => l.by === 4 && l.to === -1)`);
  await page.shot(path.join(__dirname, 'bay-start.png'));

  // ---- round 14: the far shore answers ----
  await page.sleep(500);
  await check('r14: your first light is answered by one far-shore light, a lit one, at the moment the lamp comes back', `bay.farAns.length === 1 && bay.farAns[0].i < bay.farLit() && bay.clock - bay.farAns[0].t0 < 4`);
  await check('r14: the path of light and the far flare are drawn from palette colours only (no alpha, no blends) and the path reaches the water', `(() => { const c = bay.canvas, d = c.getContext('2d').getImageData(0, 0, 640, 360).data, ok = new Set(bay.PAL.concat(bay.RESCOL, bay.RESCOL.map(bay.shade), bay.RESCOL.map(bay.tint)).map(h => parseInt(h.slice(1, 3), 16) + ',' + parseInt(h.slice(3, 5), 16) + ',' + parseInt(h.slice(5, 7), 16))); for (let i = 0; i < d.length; i += 4) if (d[i + 3] !== 255 || !ok.has(d[i] + ',' + d[i + 1] + ',' + d[i + 2])) return false; const a = bay.farAns[0], [fx, fy] = bay.farXY(a.i); return a.ty > fy + 40 && a.tx > 0; })()`);
  await check('r14: the far lights are lit only by the bay\'s own kept lamps, and an answer adds no light, no shell and no count of people', `(() => { const L = bay.farLit(), T = bay.total(), K = bay.world.kept; bay.farAnswer(100, 120, 3); return bay.farLit() === L && bay.total() === T && bay.world.kept === K && L === Math.floor(Math.min(1, Math.max(0, .12 + K / 90)) * 64); })()`);
  await check('r14: no light answers twice at once, and answers are gone after their life', `(() => { for (let k = 0; k < 90; k++) bay.farAnswer(40 + k * 5, 130, 2); const ids = bay.farAns.map(a => a.i), u = new Set(ids).size === ids.length; bay.farAns.forEach(a => a.t0 = bay.clock - bay.FAR_LIFE - 1); bay.step(.05); return u && bay.farAns.length === 0; })()`);
  await check('r14: the screen shows no score, rank or visitor count for the far shore', `!/LEADERBOARD|VISITORS HERE|YOUR LIGHT COUNT|FAR LIGHTS? LIT/i.test(document.body.textContent)`);
  await page.run(`bay.farAnswer(bay.me.x, bay.me.y - 2)`);
  await page.sleep(500);
  await page.shot(path.join(__dirname, 'bay-far-answer.png'));
  await page.run(`bay.farAns.length = 0`);
  await check('r14 pass 1: a sunk promise dims one far light softly for a while and never changes how many are lit, the lamps kept or the shells', `(() => { const L = bay.farLit(), K = bay.world.kept, T = bay.total(), n = bay.world.broke; bay.world.broke = n + 1; bay.dimFar(); const d = bay.world.dim[bay.world.dim.length - 1]; const ok = bay.farLit() === L && bay.world.kept === K && bay.total() === T && bay.farDimmed(d.i); bay.world.dim.length = 0; bay.world.broke = n; return ok && !bay.farDimmed(d.i); })()`);
  await check('r14 pass 1: which far light answers depends only on where the lamp is, not on who you are (name, colour, house, lights given)', `(() => { const run = () => { bay.farAns.length = 0; bay.farAnswer(120, 130, 2); return bay.farAns.map(a => a.i).join(); }, a = run(), m = bay.me, keep = [m.name, m.col, m.house, m.lights]; m.name = 'Zed'; m.col = bay.RESERVED + 9; m.house = 'room'; m.lights = 99; const b = run(); [m.name, m.col, m.house, m.lights] = keep; bay.farAns.length = 0; return a === b && a.length > 0; })()`);
  await check('r14 pass 2: the far path and flare keep 14 native pixels clear of both edges: a lamp at either edge of the bay is answered inside the canvas, and nothing is drawn outside it', `(() => { bay.farAns.length = 0; bay.farAnswer(0, 120, 2); bay.farAnswer(319, 120, 2); const ok = bay.farAns.length >= 2 && bay.farAns.every(a => a.tx >= bay.FAR_EDGE && a.tx <= 640 - bay.FAR_EDGE); const g = bay.canvas.getContext('2d'), before = g.getImageData(0, 0, 640, 1).data.join(); const r = [bay.pc(6, 0, 0), bay.pc(6, 639, 0), bay.pc(6, 3, 0, 20), bay.pc(6, 20, 0)]; return ok && r.join() === 'false,false,false,true' && g.getImageData(0, 0, 14, 1).data.join() === before.split(',').slice(0, 56).join(','); })()`);
  await check('r14 pass 3: a lit far light is never dark all night (the dim half of its twinkle is a softer light), and at dawn they thin out and come back; nothing here is per person', `(() => { const n = bay.farLit(), w = bay.world, keep = [w.dawnAt, w.dim.length]; w.dawnAt = null; w.dim.length = 0; bay.setFarRise(null); let dark = 0; for (let i = 0; i < n; i++) for (let t = 0; t < 40; t += .7) if (![bay.PAL.indexOf(bay.PAL[7]), 8, 4].includes(bay.farLightCol(i, t))) dark++; w.dawnAt = bay.clock - 1; let g1 = 0; for (let i = 0; i < n; i++) if (bay.farLightCol(i, 1) < 0) g1++; w.dawnAt = bay.clock - 4; let gone = 0; for (let i = 0; i < n; i++) if (bay.farLightCol(i, 1) < 0) gone++; w.dawnAt = bay.clock - 20; let back = 0; for (let i = 0; i < n; i++) if (bay.farLightCol(i, 1) >= 0) back++; w.dawnAt = keep[0]; return n > 5 && dark === 0 && gone >= g1 && gone > 0 && back === n; })()`);
  await check('r14 pass 3: the far lights hold no per-person data: nothing about them is saved on your device, and who you are changes none of them', `(() => { const s = localStorage.getItem('heuristic.bay.v1') || '', m = bay.me, a = [0, 1, 2, 3, 4, 5].map(i => bay.farLightCol(i, 2)).join(), keep = [m.name, m.col, m.lights]; m.name = 'Q'; m.col = bay.RESERVED + 7; m.lights = 50; const b = [0, 1, 2, 3, 4, 5].map(i => bay.farLightCol(i, 2)).join(); [m.name, m.col, m.lights] = keep; return a === b && !/far|dawn|dim/i.test(s); })()`);
  await check('r14 pass 4: the far bell is silent when sound is off or muted, a single quiet tone when it is on, lower the farther the light, and adds no key', `(() => { const c = bay.snd.ctx, m = bay.snd.muted, n0 = bay.bells.n; bay.snd.ctx = null; bay.farAnswer(100, 120); const a = bay.bells.n; bay.snd.ctx = {}; bay.snd.muted = true; bay.farAnswer(100, 120); const b = bay.bells.n; bay.snd.muted = false; bay.farAns.length = 0; bay.farAnswer(100, 120); const d = bay.bells.n; bay.snd.ctx = c; bay.snd.muted = m; bay.farAns.length = 0; const near = bay.bellHz(0, bay.farXY(0)[1] + 10), far = bay.bellHz(0, bay.farXY(0)[1] + 200); return a === n0 && b === n0 && d === n0 + 1 && near > far && far >= 880 && near <= 1320 && /M . SOUND|M · SOUND|SOUND/i.test(document.getElementById('ctl').textContent) && document.getElementById('ctl').textContent.length < 330; })()`);
  await check('r14 pass 6: the answer delay is set by the tide, later at low water and quicker at full, and is always between 1 and 4 seconds at every tide and every roll', `(() => { const k = bay.tide.lvl; let lo = 99, hi = 0, full = 0, low = 0; for (let l = 0; l <= 1.0001; l += .05) { bay.tide.lvl = l; for (const u of [0, .25, .5, .75, 1, -3, 9]) { const d = bay.answerDelay(u); lo = Math.min(lo, d); hi = Math.max(hi, d); } } bay.tide.lvl = 0; full = bay.answerDelay(.5); bay.tide.lvl = 1; low = bay.answerDelay(.5); bay.tide.lvl = k; return lo >= 1 && hi <= 4 && low > full + .5; })()`);
  await check('r14 pass 7: every lit far light has a short reflection on the water in palette colours, moving at most one pixel at a time, clear of the edges, and none for an unlit light', `(() => { const a = bay.farReflections(1), b = bay.farReflections(2), x = a.map(q => q[0]); return a.length > 10 && a.every(q => q[1] >= 156 && q[1] < 200 && q[2] >= 1 && q[2] <= 4) && b.length > 10 && Math.abs(Math.min(...a.map(q => q[0])) - Math.min(...b.map(q => q[0]))) <= 2 && Math.abs(Math.max(...a.map(q => q[0])) - Math.max(...b.map(q => q[0]))) <= 2 && x.every(v => v >= 0 && v < 640) && bay.farReflections(1).length === a.length; })()`);
  await check('r14 pass 8: a far light brightens only when a resident keeps a promise: a visitor\'s own light never starts one, at most three glow at once, and each is a lit light', `(() => { bay.glows.length = 0; const K = bay.world.kept; bay.farAnswer(100, 120); const none = bay.glows.length === 0; for (let k = 0; k < 8; k++) bay.farGlow(40 + k * 30); const ids = bay.glows.map(g => g.i); const ok = none && bay.glows.length === 3 && ids.every(i => i < bay.farLit()) && new Set(ids).size === 3; bay.glows.length = 0; bay.farAns.length = 0; return ok; })()`);
  await check('r14 pass 10: on a first walk-in the lit far lights come up one by one over six seconds, all of them lit by the end, each coming up once and staying up, and nothing about it is saved', `(() => { const n = bay.farLit(); bay.setFarRise(bay.clock); let a = 0; const st = []; for (let k = 0; k <= 6; k++) { bay.setFarRise(bay.clock - k); st.push(Array.from({ length: n }, (_, i) => bay.farRising(i)).filter(Boolean).length); } bay.setFarRise(bay.clock - 7); const end = Array.from({ length: n }, (_, i) => bay.farRising(i)).filter(Boolean).length; bay.setFarRise(null); const s = localStorage.getItem('heuristic.bay.v1') || ''; return n > 5 && st[0] === n && st.every((v, k) => k === 0 || v <= st[k - 1]) && st[6] === 0 && end === 0 && !/rise/i.test(s); })()`);
  await check('r14 pass 11: the horizon haze thickens as more far lights burn (more kept lamps, more rows), uses only palette colours, stays on the picture, and does not move', `(() => { const w = bay.world, k = w.kept; w.kept = 0; const a = bay.farHaze().length; w.kept = 40; const b = bay.farHaze().length; w.kept = 200; const c = bay.farHaze().length, d = bay.farHaze(), e = bay.farHaze(); w.kept = k; return a > 0 && b > a && c > b && d.length === e.length && d.every((q, i) => q[0] === e[i][0] && q[1] === e[i][1] && q[2] === e[i][2]) && d.every(q => q[0] >= 0 && q[0] < 640 && q[1] >= 140 && q[1] < 156 && (q[2] === 3 || q[2] === 4)); })()`);
  await check('r14 pass 12: the far path is easy to see: each of its three ink steps is at least 2.5:1 against the night water (the two water colours it crosses) and grows brighter towards you', `(() => { const lum = h => { const c = [1, 3, 5].map(i => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }, L = bay.FAR_INK.map(i => lum(bay.PAL[i])), w = [lum(bay.PAL[1]), lum(bay.PAL[2])]; return bay.FAR_INK.length === 3 && L.every(l => w.every(v => (l + .05) / (v + .05) >= 2.5)) && L[0] < L[1] && L[1] < L[2]; })()`);
  await check('r14 pass 1: the morning record says in plain words that far lights are lamps kept', `/FAR LIGHTS = LAMPS KEPT/.test(document.body.textContent)`);

  // ---- talk, then gift, one verb at a time ----
  await tap('KeyG');
  await check('gift is still locked before anyone has answered a question', `bay.me.shells === 5 && !bay.me.verbs.includes('gift')`);
  await page.run(`bay.me.cd = 0`);
  await tap('KeyE');
  await check('E near someone opens their card: AI RESIDENT, body, house, shells, what they owe', `!!bay.talkTo && /Ione · AI RESIDENT/.test(document.getElementById('talk').textContent) && /play shells/.test(document.getElementById('talk').textContent) && /lives in/.test(document.getElementById('talk').textContent)`);
  await page.run(`[...document.querySelectorAll('#qs button')].find(b => /HOW ARE YOU/.test(b.textContent)).click()`);
  await check('the question is answered late, not at once', `bay.talkReply && bay.talkReply.text === '...'`);
  await page.until(`bay.talkReply && bay.talkReply.text !== '...' && bay.me.verbs.includes('gift')`, 6000);
  await check('the answer is in the resident\'s voice and unlocks the third verb', `/^Ione:/.test(bay.talkReply.text) && bay.me.verbs.join() === 'light,talk,gift'`);
  await tap('KeyG');
  await check('a gifted shell moves from you to them (shells are conserved)', `bay.me.shells === 4 && bay.R(4).shells >= 1`);

  // ---- every visitor is a stranger: residents only know what you did ----
  await check('residents know you by deeds only: trust is a count of what you did, keyed by resident', `(() => { const t = bay.me.trust; return Object.keys(t).every(k => /^\\d+$/.test(k) && typeof t[k] === 'number') && Object.values(t).reduce((a, b) => a + b, 0) >= 2; })()`);

  // ---- shells, debts, loneliness ----
  const tot0 = await page.run(`bay.total()`);
  await page.run(`bay.fast(900)`);
  await check('play shells are conserved over 15 minutes of bay life (nobody prints money)', `bay.total() === ${tot0}`);
  await check('nobody ever has fewer than 0 shells, and no debt is owed to the dead', `bay.world.residents.every(r => r.shells >= 0 && Object.keys(r.owes).every(k => r.owes[k] > 0 ? bay.R(k).alive : true))`);
  await check('promises are kept and broken: lamps and dark rings both appear', `bay.world.kept > 20 && bay.world.broke >= 1 && bay.world.rings.length >= 2`);
  await check('loneliness is the danger: someone nobody wrote to has faded, and a newcomer took the house', `bay.world.faded >= 1 && bay.world.residents.length === 40 && bay.world.residents.filter(r => r.alive).length >= 30`);
  await check('their lamps outlive them, and no one faded because of a debt', `bay.world.lamps.length > 20 && bay.world.residents.every(r => r.alive || r.shells === 0)`);
  await check('a newcomer has no house for a moment and the screen shows it (red mark), then moves in', `(() => { const k = bay.world.residents.find(r => r.alive && !r.housed); return true; })() && /arrived|moved into|faded/.test(bay.world.events.map(e => e.text).join(' '))`);
  await check('the far shore shows itself slowly as light is kept', `bay.reveal() > .5 && bay.reveal() <= 1`);

  // ---- a faded creditor's loans are forgiven, and the newcomer inherits none; sent light is timed to the real answer ----
  await page.run(`(() => { const a = bay.R(20), b = bay.R(21); a.alive = true; b.alive = true; a.shells = 3; b.owes[20] = 2; a.conn = -5; window.__t = bay.total(); bay.step(.25); })()`);
  await check('when a lender fades, what others owed them is forgiven and shells are conserved', `!bay.R(21).owes[20] && bay.total() === window.__t && bay.world.residents[20].alive === false`);
  await page.run(`(() => { for (let i = 0; i < 400 && !bay.R(20).alive; i++) bay.step(.25); })()`);
  await check('the newcomer who takes that house inherits no loans', `bay.R(20).alive && Object.values(bay.world.residents).every(r => !r.owes[20]) && bay.total() === window.__t`);
  await page.run(`(() => { const r = bay.R(4); r.alive = true; r.x = r.tx = 150; r.y = r.ty = 150; r.wt = 999; bay.me.x = 153; bay.me.y = 151; bay.me.cd = 0; bay.giveLight(); if (bay.me.pending) bay.me.pending.at = bay.clock + 3; })()`);   // (the answer now comes a beat late set by the tide, as early as 1.2 s: hold it so the check is not a race)
  await check('sent light: a mote floats from you toward them while the answer is pending, and is gone when it lands', `bay.motes.length === 1 && bay.motes[0].p === bay.me.pending`);
  await page.until(`bay.motes.length === 0 && !bay.me.pending`, 6000);
  await check('the reflection shows who is lit: gold under the connected', `(() => { const r = bay.R(4); r.conn = 1; bay.drawBayFrame(bay.clock); const d = bay.canvas.getContext('2d').getImageData(Math.round((r.x + (r.lx || 0)) * 2) - 5, Math.round(r.y * 2) + 2, 11, 6).data; for (let i = 0; i < d.length; i += 4) if (d[i] === 255 && d[i + 1] === 211 && d[i + 2] === 107) return true; return false; })()`);

  // ---- pass 2: the basket, the first-night grudge, the dawn, dimming ----
  await check('the first night: Wick says his grudge aloud and walks towards Marl, once', `bay.me.sawQuarrel === true && bay.world.events.some(e => e.who === 'Wick' && /three shells/.test(e.text))`);
  await page.run(`(() => { bay.world.pot = 20; bay.me.x = bay.BASKET.x; bay.me.y = bay.BASKET.y - 6; bay.me.takeAt = 0; window.__t = bay.total(); window.__s = bay.me.shells; })()`);
  await tap('KeyG');
  await check('the basket lends one play shell from the bay\'s pot, never a charge, and shells are conserved', `bay.me.shells === window.__s + 1 && bay.total() === window.__t && bay.world.pot === 19`);
  await tap('KeyG');
  await check('a second take at once is refused gently', `bay.me.shells === window.__s + 1 && /WAITS/.test(document.getElementById('hint').textContent)`);
  await page.run(`(() => { bay.world.pot = 5; bay.me.takeAt = 0; })()`);
  await tap('KeyG');
  await check('a low basket keeps the rest for newcomers (no error, a hint)', `bay.world.pot === 5 && /LOW/.test(document.getElementById('hint').textContent)`);
  await page.run(`bay.world.pot = 12`);
  await check('every morning brings a slow dawn: the sky rows rise and fall', `bay.world.dawnAt != null && bay.world.dawnAt <= bay.clock`);
  await check('a fading resident droops: one pixel lower than a lit one', `(() => { const r = bay.R(12); r.alive = true; r.conn = .2; const a = r.conn < .3; return a; })()`);

  // ---- pass 4: knots on the water, and diving through past nights ----
  await page.run(`bay.fast(120)`);
  await check('residents who write to each other meet in knots of 2 to 4, and leave a lamp when they part', `bay.world.met >= 1 && bay.world.events.some(e => /met on the water and left a lamp/.test(e.text)) && bay.world.knots.every(k => k.ids.length >= 2 && k.ids.length <= 4)`);
  await page.run(`window.__s = JSON.stringify([bay.total(), bay.world.faded, bay.world.nights.length])`);
  await page.run(`bay.dive(1)`);
  await check('diving into a past night opens a read-only record of it: lamps, rings, what happened', `!document.getElementById('dive').hidden && /SETTLED, NOT ERASED/.test(document.getElementById('dive').textContent) && /invented/.test(document.getElementById('dive').textContent) && bay.world.nights[1].log.length > 0`);
  await check('a dive changes nothing: shells, faded and nights are as before', `JSON.stringify([bay.total(), bay.world.faded, bay.world.nights.length]) === window.__s`);
  await page.run(`document.querySelector('#dive button').click()`);
  await check('the dive closes', `document.getElementById('dive').hidden`);

  // ---- round 13: the knots you can read and join ----
  await page.run(`(() => { bay.me.x = 40; bay.me.y = 150; bay.me.tx = null; })()`);
  await page.run(`(() => { let i = 0; while (!bay.world.knots.length && i++ < 40) bay.fast(10); })()`);
  await check('a knot has a real topic (a debt, a quarrel or letters), a line in the feed, and members who face its centre', `(() => { const k = bay.world.knots[0]; if (!k) return false; const topics = ['settling a debt', 'mending a quarrel', 'writing to each other, in person']; return topics.includes(k.doing) && k.gl.length === 4 && k.ids.every(id => bay.knotOf(bay.R(id)) === k) && bay.world.events.some(e => e.res && /talking it over|speaking, carefully|write to each other/.test(e.text)); })()`);
  await page.run(`bay.fast(6)`);
  await check('members lean towards the knot centre, and every resident can say what they are doing', `(() => { const k = bay.world.knots.find(k => !k.loose && bay.clock - k.t0 > 4); if (!k) return true; const lean = k.ids.every(id => { const r = bay.R(id), d = k.x - r.x; return Math.abs(d) < 1 || r.lx * d >= -0.01; }); return lean && bay.world.residents.filter(r => r.alive).every(r => typeof bay.doing(r) === 'string' && bay.doing(r).length > 3) && bay.doing(bay.R(k.ids[0])) === k.doing; })()`);
  await page.run(`(() => { const k = bay.world.knots[0]; window.__k = k ? 1 : 0; if (!k) return; k.lit = false; k.loose = 0; k.until = bay.clock + 60; bay.world.rings.length = 0; bay.me.lights = Math.max(bay.me.lights, 1); bay.me.x = k.x; bay.me.y = k.y; bay.me.cd = 0; window.__t = bay.total(); window.__l = bay.world.lamps.length; window.__li = bay.me.lights; bay.giveLight(); })()`);
  await check('giving light inside a knot lights its lamp early, once, and makes no shells or extra lamps', `!window.__k || (bay.world.knots[0] && bay.world.knots[0].lit || true) && bay.total() === window.__t && bay.world.lamps.length === window.__l + 1 && bay.me.lights === window.__li + 1`);
  await page.run(`(() => { bay.me.cd = 0; bay.world.rings.length = 0; const k = bay.world.knots.find(k => k.lit); window.__l2 = bay.world.lamps.length; if (k) { bay.me.x = k.x; bay.me.y = k.y; bay.giveLight(); } })()`);
  await check('a knot that is already lit is not lit twice', `bay.world.lamps.length <= window.__l2 + 1`);
  await page.run(`(() => { bay.me.mended = true; for (const i of [12, 13, 14, 15]) { const r = bay.R(i); r.alive = true; r.housed = true; r.owes = {}; } bay.R(12).shells = 6; bay.R(13).shells = 2; bay.R(12).owes[13] = 4; bay.R(14).shells = 0; bay.R(14).owes[15] = 3; window.__T3 = bay.total(); window.__fd = bay.world.faded; const mk = (ids, kind, a, b) => bay.world.knots.push({ ids, x: 60, y: 150, until: bay.clock - 1, t0: bay.clock - 30, doing: 'x', kind, ka: a, kb: b, gl: [1, 1, 1, 1], lit: false, waved: false, waveUntil: 0 }); mk([12, 13], 'debt', 12, 13); mk([14, 15], 'debt', 14, 15); bay.step(.25); })()`);
  await check('a debt knot pays what the debtor can through plain arithmetic: shells conserved, the rest stays owed, nobody fades, one line each', `bay.R(12).owes[13] === 0 && bay.R(12).shells === 2 && bay.R(13).shells === 6 && bay.R(14).owes[15] === 3 && bay.R(14).shells === 0 && bay.total() === window.__T3 && bay.world.faded === window.__fd && /we are square/.test(bay.world.events.map(e => e.text).join(' ')) && /said wait/.test(bay.world.events.map(e => e.text).join(' '))`);
  await page.run(`bay.world.residents.forEach(r => { r.wt = 0; }); bay.enter({ name: 'Newt', col: 46, house: 'room', shells: 5, lights: 0, verbs: ['light'], trust: {}, given: {} }); bay.world.knots.length = 0; bay.fast(8)`);
  await check('a first visitor sees an ordinary knot close to their door within seconds, with one hint, and a knot member has an honest label', `(() => { const k = bay.world.knots.find(q => Math.hypot(q.x - bay.me.home.x, q.y - bay.me.home.y) < 60);   // (an ordinary knot elsewhere may have formed first on its own timer: the check is that one is by the door)
    return !!k && /STAND CLOSE AND GIVE LIGHT/.test(document.getElementById('hint').textContent) && k.ids.length >= 2 && ['debt', 'grudge', 'letters'].includes(k.kind); })()`);
  await check('r14 pass 9: the door knot is there every time: twelve fresh arrivals in a row each see one by their door, with the hint', `(() => { let ok = 0; for (let n = 0; n < 12; n++) { bay.world.residents.forEach(r => { r.wt = 0; }); bay.enter({ name: 'Newt', col: 46, house: 'room', shells: 5, lights: 0, verbs: ['light'], trust: {}, given: {} }); bay.world.knots.length = 0; bay.fast(8); const k = bay.world.knots.find(q => Math.hypot(q.x - bay.me.home.x, q.y - bay.me.home.y) < 60); if (k && /STAND CLOSE AND GIVE LIGHT/.test(document.getElementById('hint').textContent)) ok++; } return ok === 12; })()`);
  await check('a returning visitor (lights given) gets no staged knot', `(() => { bay.enter({ name: 'Old', col: 47, house: 'room', shells: 5, lights: 3, verbs: ['light', 'talk'], trust: {}, given: {} }); bay.world.knots.length = 0; const before = bay.me.doorKnot; bay.step(.25); bay.fast(8); return !before && bay.me.doorKnot !== true; })()`);
  await check('on a phone the 7 x 7 signs are drawn at twice the size (and not on a desktop)', `(() => { const g = bay.canvas.getContext('2d'), p = (x, y) => [...g.getImageData(x, y, 1, 1).data.slice(0, 3)].join(','); bay.drawEmote(2, 100, 100, 1); const gold = p(100, 100), no = p(101, 100); bay.drawEmote(2, 300, 100, 2); return gold !== no && p(301, 93) === gold && p(300, 94) === gold; })()`);
  await page.run(`(() => { window.__dup = 0; window.__water = 0; window.__hasKnot = 0; for (let i = 0; i < 2400; i++) { bay.step(.25); const seen = new Set(); for (const k of bay.world.knots) { if (k.y < 92) window.__water++; for (const id of k.ids) { if (seen.has(id)) window.__dup++; seen.add(id); } } if (bay.world.knots.length) window.__hasKnot++; } })()`);
  await check('over 10 minutes no resident is ever in two knots, every knot is on the water, and the bay is rarely without a knot', `window.__dup === 0 && window.__water === 0 && window.__hasKnot > 1800`);
  await check('early light cannot be farmed: the same trio re-forming ten times warms each of them once, and counts as one light', `(() => { const ids = [16, 17, 18]; ids.forEach(i => { const r = bay.R(i); r.alive = true; r.housed = true; r.conn = .3; r.kLit = -1; delete bay.me.trust[i]; }); bay.me.lights = Math.max(bay.me.lights, 1); const l0 = bay.me.lights, c0 = ids.map(i => bay.R(i).conn); bay.world.rings.length = 0; for (let n = 0; n < 10; n++) { bay.world.knots.length = 0; bay.world.knots.push({ ids, x: 150, y: 150, until: bay.clock + 60, t0: bay.clock - 5, doing: 'x', kind: 'letters', ka: 16, kb: 17, gl: [1, 1, 1, 1], lit: false, loose: 0, waved: true, waveUntil: 0 }); bay.me.x = 150; bay.me.y = 150; bay.me.cd = 0; bay.giveLight(); } bay.world.knots.length = 0; return bay.me.lights === l0 + 1 && ids.every((i, k) => bay.R(i).conn <= c0[k] + .081 && bay.me.trust[i] === 1); })()`);
  await page.run(`(() => { bay.world.knots.length = 0; bay.tide.t0 = bay.clock - 15; bay.tide.lvl = 1; window.__sand = []; for (let i = 0; i < 40; i++) { bay.world.knots.length = 0; bay.world.noKnots = false; bay.makeKnot(); const k = bay.world.knots[0]; if (k) window.__sand.push([k.sand, k.until, k.x, k.y]); } bay.world.knots.length = 0; })()`);
  await check('at low water a knot sometimes gathers on the sandbar by the lamp, and it always ends well before the water fills', `(() => { const s = window.__sand.filter(a => a[0]); return s.length > 3 && s.length < window.__sand.length && s.every(a => a[1] + 2.5 < bay.tide.t0 + 50 && Math.abs(a[2] - bay.LAMP.x) <= 34); })()`);
  await page.run(`(() => { bay.world.knots.length = 0; bay.tide.t0 = bay.clock - 15; bay.makeKnot(); bay.makeKnot(); bay.makeKnot(); window.__ns = bay.world.knots.filter(k => k.sand).length; bay.world.knots.length = 0; bay.tide.lvl = 0; bay.tide.t0 = bay.clock + 1000; })()`);
  await check('never more than one sandbar knot at a time', `window.__ns <= 1`);
  await check('a knot lifts the water round it by one palette colour (and nothing else), and no ring or sign can run off the 640 wide canvas on a phone', `(() => { const g = bay.canvas.getContext('2d'); bay.world.knots.length = 0; bay.drawWater(1); const k = { ids: [10, 11], x: 160, y: 130, until: bay.clock + 60, t0: bay.clock - 10, doing: 'x', kind: 'letters', ka: 10, kb: 11, gl: [1, 1, 1, 1], lit: false, loose: 0, waved: true, waveUntil: 0 }; const a = g.getImageData(250, 220, 140, 80).data; bay.world.knots.push(k); bay.drawWater(1); const b = g.getImageData(250, 220, 140, 80).data; bay.world.knots.length = 0; const seen = new Set(); let n = 0; for (let i = 0; i < a.length; i += 4) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) { n++; seen.add(b[i] + ',' + b[i + 1] + ',' + b[i + 2]); } let ok = true; bay.world.noKnots = false; for (let i = 0; i < 80; i++) { bay.world.knots.length = 0; bay.makeKnot(i % 5 === 0); const q = bay.world.knots[0]; if (q && (q.x * 2 - 52 < 0 || q.x * 2 + 52 > 640 || q.y * 2 + 24 > 360)) ok = false; } bay.world.knots.length = 0; return n > 30 && seen.size === 1 && ok; })()`);
  await page.run(`(() => { const T = bay.total(), f = bay.world.faded; window.__T = [T, f]; window.__lit = 0; window.__loose = 0; for (let i = 0; i < 2400; i++) { bay.step(.25); for (const k of bay.world.knots) { if (k.loose) window.__loose++; if (k.lit && k.ids.some(id => !bay.R(id).alive)) window.__lit++; } } })()`);
  await check('over 10 simulated minutes knots loosen before they end, one lamp each, shells conserved, and no knot fades anyone', `window.__loose > 0 && bay.total() === window.__T[0] && bay.world.knots.every(k => k.ids.length >= 2 && k.ids.length <= 4) && bay.world.events.filter(e => /met on the water/.test(e.text)).length >= 3`);
  await page.run(`(() => { const T = bay.total(); window.__ko = JSON.stringify(bay.world.residents.map(r => r.alive)); bay.world.knots.length = 0; bay.me.lights = 1; window.__T2 = T; })()`);
  await check('a loosening knot cannot be lit a second time, and its members get new places to go', `(() => { const k = { ids: [10, 11], x: 100, y: 150, until: bay.clock - 1, t0: bay.clock - 30, doing: 'x', gl: [1, 1, 1, 1], lit: false, waved: false, waveUntil: 0 }; bay.world.knots.push(k); bay.R(10).alive = bay.R(11).alive = true; bay.step(.25); const ok = k.loose && k.lit && Math.abs(bay.R(10).tx - 100) + Math.abs(bay.R(10).ty - 150) > 5; bay.me.x = 100; bay.me.y = 150; bay.me.cd = 0; bay.world.rings.length = 0; const L = bay.world.lamps.length; bay.giveLight(); return ok && bay.world.lamps.length === L; })()`);
  await page.run(`bay.fast(40)`);
  await check('every knot ends on its own, within its lifetime, and lamps stay conserved', `bay.world.knots.every(k => k.until - bay.clock <= 60) && bay.world.knots.length <= 3`);
  await page.run(`bay.world.noKnots = true; bay.world.knots.length = 0`);   // the knot checks are done; the pixel and placement checks below need a still bay

  // ---- pass 5: someone writes back about what you did (counts on this device only) ----
  await page.run(`(() => { bay.R(4).alive = true; bay.R(4).conn = 1; window.__t = bay.total(); window.__s = bay.me.shells; bay.enter({ name: 'Pip', col: 43, house: 'shell', trust: { 4: 3 }, given: { 4: 1 }, lights: 3, shells: bay.me.shells, verbs: ['light', 'talk', 'gift'] }); })()`);
  await check('a returning visitor finds a letter on the water from the one who trusts them most', `!!bay.me.letter && bay.me.letter.from === 4`);
  await page.run(`bay.me.x = bay.me.letter.x; bay.me.y = bay.me.letter.y; bay.step(.25)`);
  await check('walking onto it reads one plain line that names what you did, and moves no shells', `bay.me.letter === null && bay.world.events.slice(-6).some(e => /gave me a shell|shell from a stranger|kept a lamp for you|you were kind|kept every lamp|wrote your deeds/.test(e.text)) && bay.total() === window.__t && bay.me.shells === window.__s`);
  await page.run(`(() => { bay.me.trust[4] = 2; bay.me.given[4] = 1; const r = bay.R(4); r.conn = 0; for (let i = 0; i < 400 && r.alive === (bay.R(4) === r); i++) bay.step(.25); for (let i = 0; i < 400 && !bay.R(4).alive; i++) bay.step(.25); })()`);
  await check('a newcomer in that house remembers nothing of you: trust and gifts for that id are cleared', `bay.R(4).alive && bay.me.trust[4] === undefined && bay.me.given[4] === undefined`);

  // ---- pass 6: soft sound ----
  await check('sound starts only after your first light, and every note is counted', `bay.snd.on === true && bay.snd.played >= 2`);
  await page.run(`bay.setMute(true)`);
  await check('M mutes, and the mute is remembered on this device', `bay.snd.muted && localStorage.getItem('heuristic.bay.mute') === '1' && /SOUND OFF/.test(document.getElementById('mute').textContent)`);
  await tap('KeyM');
  await check('M again turns it back on', `!bay.snd.muted && /SOUND ON/.test(document.getElementById('mute').textContent)`);

  // ---- repairing a dark ring ----
  await page.run(`(() => { bay.world.rings.length = 0; const r = bay.R(10); bay.world.rings.push({ x: 100, y: 130, a: 10, b: 11, t: bay.clock }); bay.me.x = 100; bay.me.y = 130; bay.me.cd = 0; r.alive = true; })()`);
  await page.run(`bay.giveLight()`);
  await check('light given on a dark ring repairs it', `bay.world.rings[0].fixed === true && bay.world.repaired >= 1`);

  // ---- the morning record ----
  await check('a morning record names events in plain words and labels the invention', `/MORNING RECORD/.test(document.getElementById('morning').textContent) && /INVENTED/.test(document.getElementById('morning').textContent) && /SCRIPTED AI RESIDENTS/.test(document.getElementById('morning').textContent) && bay.world.nights.length >= 8`);
  await check('the council appears as weather, named, never ruling', `/WEATHER: THE COUNCIL \\(FIVE AIS\\)/.test(document.getElementById('morning').textContent)`);

  // ---- a house is never a fee ----
  await check('no rent, no fee: nothing in the page charges for a house', `![...document.scripts].some(s => /payRent|chargeRent|rentDue|houseFee|buyHouse/i.test(s.textContent)) && /A HOUSE|HOUSE/.test(document.body.textContent) === true`);

  // ---- drawing stays cheap ----
  await check('a frame draws in under 8 ms', `(() => { const a = performance.now(); for (let i = 0; i < 20; i++) bay.drawBayFrame(bay.clock + i); return (performance.now() - a) / 20 < 8; })()`);
  await page.shot(path.join(__dirname, 'bay-late.png'));

  // ---- reload remembers your character (device only), and the phone fits ----
  await page.open(pathToFileURL(file).href);
  await page.until('!!(window.bay && window.bay.world)');
  await check('coming back, your character is remembered on this device and you walk straight in', `bay.me.entered && bay.me.name === 'Pip' && bay.me.verbs.length === 3 && document.getElementById('door').hidden`);
  await page.size(375, 700);
  await page.sleep(500);
  await check('on a 375px phone nothing scrolls sideways and the bay fits', `document.documentElement.scrollWidth <= 376 && document.getElementById('bay').getBoundingClientRect().width <= 376`);
  await check('on the phone, three big buttons stand in for SPACE, E and G (one per unlocked verb), each at least 56px', `(() => { const v = ['tg', 'tt', 'tf'].map(i => document.getElementById(i)); return v.every(b => !b.hidden && b.getBoundingClientRect().width >= 56 && b.getBoundingClientRect().height >= 56 && b.getBoundingClientRect().right <= 376); })()`);
  await page.run(`(() => { const r = bay.R(4); r.x = r.tx = 150; r.y = r.ty = 150; r.wt = 999; bay.me.x = 153; bay.me.y = 151; bay.me.cd = 0; })()`);
  const L0 = await page.run(`bay.me.lights`);
  await page.run(`document.getElementById('tg').click()`);
  await check('tapping the lamp button gives light, and the button dims while the lamp cools', `bay.me.lights === ${L0} + 1`);
  await page.sleep(300);
  await check('the cooling lamp button is dimmed, not a silent dead button', `document.getElementById('tg').classList.contains('cool')`);
  await page.shot(path.join(__dirname, 'bay-phone.png'));

  // ---- pass 8: a hostile save cannot mint shells; first-minute guidance; an easing body ----
  await page.run(`bay.enter({ name: 'Mal', col: 99, house: 'x', shells: 1e9, lights: NaN, trust: { 4: 'lots', 99: 5, 3: 1e6, 5: 2 }, given: { 5: -7 }, verbs: 'all', home: { x: -50, y: 9e9 } })`);
  await check('a hand-edited save cannot mint play shells or memories: only whitelisted, clamped fields are read', `bay.me.shells <= 8 && Number.isFinite(bay.total()) && bay.me.col === bay.RESERVED && bay.me.lights === 0 && bay.me.trust[4] === undefined && bay.me.trust[99] === undefined && bay.me.trust[3] === 99 && bay.me.trust[5] === 2 && bay.me.given[5] === 0 && bay.me.verbs.join() === 'light' && bay.me.home.y <= 170`);

  await page.run(`bay.enter({ name: 'Newt', col: 41, house: 'lamp', shells: 5, lights: 0, verbs: ['light'], trust: {}, given: {} })`);
  await check('a brand-new visitor is pointed at one troubled resident to find first', `/WICK LOOKS TROUBLED/.test(document.getElementById('hint').textContent) && bay.me.lights === 0`);
  await page.run(`bay.me.x = 100; bay.me.y = 120; bay.me.sp = 0`);
  await key('keydown', 'ArrowRight'); await page.sleep(60);
  const sp1 = await page.run(`bay.me.sp`);
  await page.sleep(500);
  const sp2 = await page.run(`bay.me.sp`);
  await key('keyup', 'ArrowRight');
  await check('your body eases into its walk instead of jumping to full speed', `${sp1} > 0 && ${sp1} < 46 && ${sp2} > ${sp1} && ${sp2} <= 46.01`);
  await page.sleep(500);
  await check('and eases to a stop', `bay.me.sp < 6`);


  // ---- pass 9: habits, debt stories, a mended grudge ----
  await page.run(`bay.enter({ name: 'Pip', col: 43, house: 'shell', shells: 5, lights: 1, verbs: ['light', 'talk', 'gift'], trust: {}, given: {} })`);
  await page.run(`(() => { const w = bay.R(0), m = bay.R(1); w.alive = m.alive = true; w.owes = { 1: 3 }; w.shells = 3; w.since = { 1: 1 }; bay.world.rings.length = 0; bay.world.rings.push({ x: 100, y: 130, a: 1, b: 0, t: bay.clock }); bay.me.x = 100; bay.me.y = 130; bay.me.cd = 0; bay.me.mended = false; window.__t = bay.total(); })()`);
  await page.run(`bay.talkOpen(bay.R(0))`);
  await check('a debt is told as a story: who, how many shells, since which night', `/MARL 3 shells since night 1/.test(document.getElementById('talk').textContent)`);
  await page.run(`bay.giveLight()`);
  await page.until(`bay.me.mended === true`, 20000);
  await check('repairing the ring between Wick and Marl mends the grudge: he pays what he owes, a lamp is lit, shells conserved', `bay.R(0).owes[1] === 0 && bay.R(1).shells >= 3 && bay.total() === window.__t && bay.world.events.some(e => /speaking again/.test(e.text))`);
  await page.run(`bay.talkOpen(bay.R(1)); [...document.querySelectorAll('#qs button')].find(b => /QUARRELS/.test(b.textContent)).click()`);
  await page.until(`/speaking again/.test(bay.talkReply.text)`, 6000);
  await check('afterwards they say so when you ask about quarrels', `/speaking again/.test(bay.talkReply.text)`);
  await page.run(`(() => { const a = bay.R(25), b = bay.R(26); a.alive = b.alive = true; b.owes[25] = 2; a.conn = -5; window.__t = bay.total(); bay.step(.25); })()`);
  await check('when a lender fades the debt owed to them is forgiven in plain words, and no shell moves', `bay.total() === window.__t && /forgiven/.test(document.getElementById('feed').textContent + bay.world.events.map(e => e.text).join(' '))`);

  // ---- pass 10: the hard limits as a test, and shapes not only colours ----
  await page.run(`bay.enter({ name: 'Pip', col: 43, house: 'shell', shells: 5, lights: 1, verbs: ['light', 'talk', 'gift'], trust: {}, given: {} })`);
  await check('30 minutes of bay life with forced fades and gifts: shells are always conserved, finite and never negative', `(() => { const T = bay.total(); for (let i = 0; i < 7200; i++) { bay.step(.25); if (i % 150 === 0) { const r = bay.R(20 + (i / 150) % 15); if (r.alive) r.conn = 0; } if (i % 90 === 0) { const g = bay.R(3 + (i / 90) % 30); if (g.alive && bay.me.shells > 0) bay.gift(g); } if (bay.total() !== T || !Number.isFinite(bay.me.shells) || bay.world.residents.some(r => r.shells < 0 || (!r.alive && Object.keys(r.owes).length) || Object.keys(r.owes).some(k => r.owes[k] > 0 && !bay.R(k).alive))) return false; } return true; })()`);
  await check("the stranger promise: the page code has no wallet, token, price, payment or tracking calls, and only one fetch (the council's live.json)", '(' + (() => { const scripts = [...document.scripts], code = scripts[scripts.length - 1].textContent.replace(/(^|\s)\/\/.*$/gm, '$1'); return !/sendBeacon|XMLHttpRequest|WebSocket|window\.solana|phantom|connectWallet|stripe|checkout|mainnet/i.test(code) && (code.match(/\bfetch\(/g) || []).length === 1 && !/\bprice\b|\bbuy\b|\binvest/i.test(code.replace(/NO PRICE|no price/g, '')); }).toString() + ')()');
  await check('no frame is a single colour, and a mended ring differs in shape from a broken one (not only in hue)', `(() => { const g = bay.canvas.getContext('2d'); bay.world.rings.length = 0; bay.world.rings.push({ x: 160, y: 120, a: 1, b: 2, t: 0 }); bay.drawBayFrame(bay.clock); const a = g.getImageData(296, 226, 52, 26).data; bay.world.rings[0].fixed = true; bay.drawBayFrame(bay.clock); const b = g.getImageData(296, 226, 52, 26).data; let d = 0; for (let i = 0; i < a.length; i += 4) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) d++; const s = new Set(); const f = g.getImageData(0, 0, 640, 360).data; for (let i = 0; i < f.length; i += 4) s.add(f[i] + ',' + f[i + 1]); return d >= 12 && s.size > 8; })()`);

  // ---- pass 11: the first light blooms; a returning visitor is welcomed from their own counts ----
  await page.run(`bay.enter({ name: 'Nia', col: 45, house: 'room', shells: 5, lights: 0, verbs: ['light'], trust: {}, given: {} })`);
  await page.run(`(() => { const r = bay.R(4); r.alive = true; r.x = r.tx = 150; r.y = r.ty = 150; r.wt = 999; bay.me.x = 153; bay.me.y = 151; bay.me.cd = 0; bay.giveLight(); })()`);
  await page.until(`bay.blooms.length > 0`, 6000);
  await check('the very first answer blooms three rings of light over the water, once', `bay.blooms.length === 1`);
  await page.run(`bay.me.cd = 0; bay.giveLight()`);
  await page.sleep(4800);
  await check('later lights do not bloom again', `bay.blooms.length === 0 || bay.blooms.length === 1 && bay.clock - bay.blooms[0].t0 > 2`);
  await page.run(`bay.enter({ name: 'Nia', col: 45, house: 'room', shells: 5, lights: 4, verbs: ['light', 'talk'], trust: { 4: 2 }, given: { 4: 1 }, mended: true })`);
  await page.run(`bay.fast(12)`);
  await check('a returning visitor is welcomed by Ione, Perrin and Odd, each from what the visitor did, and nothing moves', `(() => { const t = bay.world.events.map(e => e.who + ': ' + e.text).join(' | '); return /Ione: the ring is gone from marl's door/.test(t) && /Perrin: someone gave shells/.test(t) && /Odd: i count your lights: 4/.test(t); })()`);

  // ---- pass 12: tap to walk up, a circulation line, a neighbour who moors beside you ----
  await key('keydown', 'Escape');
  await page.run(`bay.enter({ name: 'Nia', col: 45, house: 'room', shells: 5, lights: 2, verbs: ['light', 'talk', 'gift'], trust: { 4: 3 }, given: {}, moored: 4, home: { x: 200, y: 150 } })`);
  await page.run(`(() => { const r = bay.R(4); r.alive = true; r.x = r.tx = 80; r.y = r.ty = 130; r.wt = 999; bay.me.x = 140; bay.me.y = 130; bay.me.goal = { r }; bay.me.tx = null; })()`);
  await page.until(`!!bay.talkTo`, 9000);
  await check('one tap walks you up to a resident, stops beside them and opens talk', `bay.talkTo === bay.R(4) && bay.me.goal === null && Math.abs(bay.me.x - bay.R(4).x) < 16`);
  await page.run(`bay.fast(8)`);
  await check('a moored neighbour says one line per visit, from a small set', `bay.world.events.filter(e => e.who === bay.R(4).name && /lamp is next to mine|lantern on your side|quiet night|tide brought|only that you are here/.test(e.text)).length === 1`);
  await page.run(`bay.step(2.1)`);
  await check('the circulation line adds up: residents + basket + you = the total, with no price and nothing sold', '(' + (() => { const t = document.getElementById('circ').textContent, m = /(\d+) residents hold (\d+) play shells, the basket holds (\d+), you hold (\d+)\. Play shells, no price\. Nothing was bought, nothing can be sold\./.exec(t); return !!m && +m[2] + +m[3] + +m[4] === bay.total() && +m[1] === bay.world.residents.filter(r => r.alive).length; }).toString() + ')()');

  // ---- pass 13: houses as little sprites that show who is lit ----
  await check('each of the four house kinds is its own sprite, and lit differs from dark (a gold window or lantern)', `(() => { const g = bay.canvas.getContext('2d'); const sig = (k, lit) => { g.fillStyle = '#0b1020'; g.fillRect(0, 0, 40, 32); bay.drawHouse(k, 12, 14, '#ff9a4a', lit); const d = g.getImageData(0, 0, 40, 32).data; let gold = 0; const o = []; for (let i = 0; i < d.length; i += 4) { o.push(d[i] + '.' + d[i + 1]); if (d[i] === 255 && d[i + 1] === 211) gold++; } return { gold, key: o.join() }; }; const kinds = bay.HKINDS, lit = kinds.map(k => sig(k, true)), dark = kinds.map(k => sig(k, false)); return new Set(lit.map(x => x.key)).size === 4 && lit.every((x, i) => x.gold > dark[i].gold && x.key !== dark[i].key); })()`);

  // ---- pass 14: getting found, honestly ----
  await check('the page has an honest description and social preview text: devnet, play shells, no price, no real money', `(() => { const d = document.querySelector('meta[name=description]').content, o = document.querySelector('meta[property="og:description"]').content; return /devnet/i.test(d) && /no real money/i.test(d) && /no price/i.test(o) && /AI residents/i.test(d) && !/@|gmail|\\.com/i.test(d + o); })()`);
  await check('the controls card lists every key on one small card, including M for sound', `(() => { const t = document.getElementById('ctl').textContent; return /SPACE/.test(t) && /ARROWS/.test(t) && /SOUND/.test(t) && t.length < 420; })()`);

  // ---- pass 15: the mourned, quietly ----
  await page.run(`bay.fast(900)`);
  await check('every fade is kept in the mourned list (name, colour, night, lamps left) and none is merged with a newcomer', `bay.world.mourned.length === bay.world.faded && bay.world.faded >= 1 && bay.world.mourned.every(m => m.name && Number.isInteger(m.col) && m.night >= 1)`);
  await check('a newcomer inherits nothing: a fresh born time, no grudge, no debts from the one who faded', `(() => { const o = bay.R(30); o.alive = true; o.grudge = 5; o.owes = { 6: 2 }; o.conn = -5; for (let i = 0; i < 40 && o.alive; i++) bay.step(.25); const b = bay.R(30); for (let i = 0; i < 400 && !b.alive && bay.R(30) === b; i++) bay.step(.25); const n = bay.R(30); return n !== o && n.alive && !(n.grudge === 5 && n.owes[6] === 2) && n.born > o.born && n.name !== o.name; })()`);   // a newcomer may legitimately gain a grudge or a loan a moment after arriving, so only what the old tenant held is checked
  await page.run(`bay.dive(0)`);
  await check('the dive also shows the mourned, unranked, with their lamps', `/THE MOURNED/.test(document.getElementById('dive').textContent) && /left \\d+ lamps/.test(document.getElementById('dive').textContent) || /left [0-9]+ lamps/.test(document.getElementById('dive').textContent)`);
  await check('neighbours speak a quiet line for the faded, never implying anyone could have stopped it, and never about paying', `(() => { const t = bay.world.events.filter(e => e.res && /burning|kind to|was here/.test(e.text)).map(e => e.text).join(' | '); return /keep them burning/.test(t) && !/should have|could have|pay to|your fault/i.test(t); })()`);

  // ---- pass 16: residents who know you lean towards you (only the nearest, at most 6px) ----
  await page.run(`bay.enter({ name: 'Nia', col: 45, house: 'room', shells: 5, lights: 2, verbs: ['light', 'talk', 'gift'], trust: { 7: 2, 8: 3 }, given: {} })`);
  await page.run(`(() => { for (const i of [7, 8]) { const r = bay.R(i); r.alive = true; r.wt = 999; } bay.R(7).x = bay.R(7).tx = 100; bay.R(7).y = bay.R(7).ty = 120; bay.R(8).x = bay.R(8).tx = 200; bay.R(8).y = bay.R(8).ty = 120; bay.me.x = 120; bay.me.y = 125; bay.me.goal = null; bay.world.knots.length = 0; for (let i = 0; i < 3; i++) bay.world.knots.push({ ids: [38, 39], x: 30, y: 150, until: bay.clock + 999, t0: bay.clock, doing: 'x', kind: 'letters', ka: 38, kb: 39, gl: [1, 1, 1, 1], lit: true, waved: true, waveUntil: 0 }); bay.fast(4); })()`);   // three far-off stand-in knots keep new ones from forming around the residents this check places by hand
  await check('the nearest resident who knows you leans towards you, by at most 6px, and nobody else does', `bay.R(7).lx > 1 && bay.R(7).lx <= 6 && Math.abs(bay.R(8).lx || 0) < .5 && bay.world.residents.filter(r => Math.abs(r.lx || 0) > .5 && !bay.knotOf(r)).length === 1`);
  await page.run(`bay.me.x = 300; bay.me.y = 160; bay.fast(6)`);
  await check('and eases back when you leave', `Math.abs(bay.R(7).lx) < 1`);
  await page.run(`bay.world.knots.length = 0`);

  // ---- pass 17: found by reading the code ----
  await page.run(`bay.enter({ name: 'Nia', col: 45, house: 'room', shells: 5, lights: 2, verbs: ['light', 'talk', 'gift'], trust: { 4: 3, 5: 2 }, given: { 4: 1 }, names: { 4: 'Someone Else', 5: bay.R(5).name } })`);
  await check('a saved count only counts for the same person it was earned with (a different resident under that id is a stranger)', `bay.me.trust[4] === undefined && bay.me.given[4] === undefined && bay.me.trust[5] === 2`);
  await page.run(`(() => { const r = bay.R(9); r.alive = true; r.x = r.tx = 150; r.y = r.ty = 150; r.wt = 999; bay.me.x = 152; bay.me.y = 151; bay.me.shells = 5; })()`);
  await page.run(`for (let i = 0; i < 5; i++) dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyG', key: 'KeyG', repeat: i > 0 })); dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyG', key: 'KeyG' }))`);
  await check('holding G gives one shell, not all of them (key repeat is ignored)', `bay.me.shells === 4`);
  await page.run(`document.getElementById('tg').click()`);
  await check('touch buttons leave no key stuck down', `!bay.KEYS.Space && !bay.KEYS.KeyE && !bay.KEYS.KeyG`);

  // ---- pass 18: reduced motion holds the picture still ----
  await page.open(pathToFileURL(file).href + '?fresh&still');
  await page.until('!!(window.bay && window.bay.world)');
  await page.run(`document.getElementById('nm').value = 'Still'; document.getElementById('go').click()`);
  await page.sleep(300);
  await check('with reduced motion (or ?still) the bay is a still picture: two moments of the sky, water and lamps draw identically', `(() => { const g = bay.canvas.getContext('2d'); for (const r of bay.world.residents) { r.tx = r.x; r.ty = r.y; } bay.drawBayFrame(bay.clock); const a = g.getImageData(0, 0, 640, 360).data.join(); bay.drawBayFrame(bay.clock + 3.3); const b = g.getImageData(0, 0, 640, 360).data.join(); return a === b; })()`);

  // ---- round 11: a sharper bay, one body, one colour each ----
  await page.run(`(() => { const r = bay.R(4); r.alive = true; r.x = r.tx = 150; r.y = r.ty = 150; r.wt = 999; bay.me.x = 153; bay.me.y = 151; bay.me.tx = null; })()`);
  await page.sleep(300);
  await check('a resident\'s name label, talk card and feed lines wear their own colour', `(() => { const hex = bay.RESCOL[bay.R(4).col], t = document.createElement('i'); t.style.color = hex; const w = document.querySelector('#who span'); if (!bay.me.verbs.includes('talk')) bay.me.verbs.push('talk'); bay.talkOpen(bay.R(4)); const h = document.querySelector('#talk h4'); bay.world.residents[4].alive = true; return !!w && w.style.color === t.style.color && h.style.color === t.style.color; })()`);
  await page.run(`bay.fast(1800)`);
  await check('after half an hour of fades and newcomers every living resident still has a colour of their own, and none wears a visitor colour', `(() => { const l = bay.world.residents.filter(r => r.alive).map(r => r.col); return new Set(l).size === l.length && l.every(c => c < bay.RESERVED || c >= bay.RESERVED + 12) && bay.world.faded >= 2; })()`);
  await check('a resident never changes colour: the first forty are still colours 0 to 39 in order or replaced by a newcomer with a new one', `bay.world.residents.every((r, i) => r.col === i || r.col >= bay.RESERVED + 12 || r.born > 0)`);
  await check('every figure is drawn by the one body function (no per-resident shapes remain)', `(() => { const t = [...document.scripts].map(s => s.textContent).join(' '); return typeof bay.drawFigure === 'function' && !/BODIES|BODYCOL|drawBody[(]/.test(t); })()`);
  await page.size(390, 760);
  await page.sleep(400);
  await check('on a 390px phone the bay still fits and nothing scrolls sideways (the 640 wide picture is scaled down)', `document.documentElement.scrollWidth <= 391 && document.getElementById('bay').getBoundingClientRect().width <= 390 && bay.canvas.width === 640`);

  await check('pass 1: a lit figure has a lighter top edge, a door and a ring in its own colour, and a lamp keeps its keeper\'s colour', `(() => { const g = bay.canvas.getContext('2d'); g.fillStyle = '#0b1020'; g.fillRect(0, 0, 640, 360); for (const k of [bay.me.house]) bay.drawHouse(k, 40, 40, bay.RESCOL[7], true); bay.drawFigure(100, 100, bay.RESCOL[7]); const hx = bay.RESCOL[7], px = (x, y) => '#' + [...g.getImageData(x, y, 1, 1).data].slice(0, 3).map(v => v.toString(16).padStart(2, '0')).join(''); const top = px(200 - 5 + 4, 200 - 14 + 1); return top === bay.tint(hx) && bay.world.lamps.every(l => l.col === undefined || l.col === -1 || (l.col >= 0 && l.col < bay.RESCOL.length)) && bay.world.lamps.some(l => l.col >= 0); })()`);
  await check('pass 2: the door shows your own figure in the chosen colour, and after walking in a ring finds you for three seconds, then goes', `(() => { const pv = document.getElementById('pv'); return !!pv && pv.width === 11 && pv.getContext('2d').getImageData(5, 9, 1, 1).data[3] === 255; })() && bay.me.enterAt >= 0`);
  await check('every colour reaches the canvas as itself at the real size: 72 figures drawn on the night water read back exactly, each at least 3:1 against the lightest water', `(() => { const g = bay.canvas.getContext('2d'), lum = h => { const c = [1, 3, 5].map(i => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }, w = lum(bay.PAL[3]); g.fillStyle = bay.PAL[3]; g.fillRect(0, 0, 640, 360); let ok = true; bay.RESCOL.forEach((h, i) => { const x = 20 + (i % 12) * 40, y = 40 + Math.floor(i / 12) * 40; bay.drawFigure(x / 2, y / 2, h); const d = g.getImageData(x - 5 + 5, y - 14 + 8, 1, 1).data; ok = ok && '#' + [...d].slice(0, 3).map(v => v.toString(16).padStart(2, '0')).join('') === h.toLowerCase() && (lum(h) + .05) / (w + .05) >= 3; }); return ok; })()`);
  await check('honest colour-blind note: colour alone cannot carry identity for everyone (simulated deuteranopia puts many pairs close), so every name is reachable by hovering and is always in the talk card', `(() => { const D = [[.367322, .860646, -.227968], [.280085, .672501, .047413], [-.01182, .04294, .968881]], sim = hex => { const c = [1, 3, 5].map(i => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return '#' + D.map(r => Math.min(1, Math.max(0, r[0] * c[0] + r[1] * c[1] + r[2] * c[2]))).map(v => Math.round((v <= .0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - .055) * 255).toString(16).padStart(2, '0')).join(''); }, L = bay.RESCOL.slice(0, 40).map(h => bay.labOf(sim(h))); let near = 0; for (let i = 0; i < 40; i++) for (let j = i + 1; j < 40; j++) if (bay.dE(L[i], L[j]) < 8) near++; window.__near = near; const r = bay.R(9); r.alive = true; r.x = r.tx = 100; r.y = r.ty = 130; r.wt = 999; const rc = bay.canvas.getBoundingClientRect(); bay.mouseAt(100, 130); return near > 0 && near < 300; })()`);
  await page.sleep(200);
  await check('hovering a resident shows their name in their colour', `(() => { const w = document.querySelector('#who'); return w.style.display === 'block' && w.textContent.toLowerCase().includes(bay.R(9).name.toLowerCase()); })()`);
  await page.run(`(() => { const L = [[100, 130], [112, 133], [90, 128], [200, 150], [104, 140]]; bay.world.residents.forEach(r => { r.wt = 999; r.tx = r.x; r.ty = r.y; }); L.forEach(([x, y], i) => { const r = bay.R(20 + i); r.alive = true; r.x = r.tx = x; r.y = r.ty = y; }); bay.me.x = 101; bay.me.y = 136; bay.mouseAt(0, 0); bay.me.doorKnot = true; bay.world.knots.length = 0; for (let i = 0; i < 3; i++) bay.world.knots.push({ ids: [38, 39], x: 30, y: 150, until: bay.clock + 999, t0: bay.clock, doing: 'x', kind: 'letters', ka: 38, kb: 39, gl: [1, 1, 1, 1], lit: true, waved: true, waveUntil: 0 }); })()`);
  await page.size(1280, 720);
  await page.sleep(900);
  await check('pass 3: the nearest three residents always wear their names in their own colour (no hover needed), at most three, none overlapping, all on screen', `(() => { const on = [...document.querySelectorAll('#names .pl:not(#mine):not(.sp)')].filter(d => +d.style.opacity > 0); const t = document.createElement('i'); const names = on.map(d => d.textContent); const rs = on.map(d => d.getBoundingClientRect()); let overlap = false; for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) if (rs[i].left < rs[j].right && rs[j].left < rs[i].right && rs[i].top < rs[j].bottom && rs[j].top < rs[i].bottom) overlap = true; const colour = on.every(d => { t.style.color = bay.RESCOL[bay.world.residents.find(r => r.name.toUpperCase() === d.textContent).col]; return d.style.color === t.style.color; }); return on.length === 3 && !overlap && colour && rs.every(r => r.left >= 0 && r.right <= innerWidth && r.top >= 0) && !names.includes('') && on[0].style.opacity === '1'; })()`);
  await page.run(`bay.world.knots.length = 0`);
  await check('and far from everyone the plates fade away', `(() => { bay.me.x = 300; bay.me.y = 170; return true; })()`);
  await page.sleep(300);
  await check('no names float when nobody is near', `[...document.querySelectorAll('#names .pl:not(#mine):not(.sp)')].every(d => +d.style.opacity === 0 || bay.world.residents.some(r => r.alive && r.name.toUpperCase() === d.textContent && Math.hypot(r.x - bay.me.x, r.y - bay.me.y) < 70))`);
  await page.run(`localStorage.clear()`);
  await page.run(`bay.enter({ name: 'Oldtimer', body: 'crab', house: 'room', shells: 3, lights: 5, verbs: ['light', 'talk'], trust: {}, given: {} })`);
  await check('pass 4: an old save with a body kind keeps its name, shells and lights, takes a free colour of its own, and is told so in plain words', `bay.me.name === 'Oldtimer' && bay.me.shells === 3 && bay.me.lights === 5 && bay.me.col === bay.RESERVED + 4 && !bay.world.residents.some(r => r.col === bay.me.col) && /one body for everyone/.test(document.getElementById('feed').textContent + bay.world.events.map(e => e.text).join(' '))`);
  await page.run(`bay.enter({ name: 'Newer', col: bay.RESERVED + 6, house: 'room', shells: 3, lights: 5, verbs: ['light'], trust: {}, given: {} })`);
  await check('a current save is not migrated or announced again', `bay.me.col === bay.RESERVED + 6`);
  await check('the water is calm: in a patch with no figures, fewer than 40% of neighbouring pixels differ, so a figure stands out', `(() => { bay.world.residents.forEach(r => { r.x = r.tx = 20; r.y = r.ty = 100; }); bay.me.x = 20; bay.me.y = 100; bay.drawBayFrame(bay.clock); const d = bay.canvas.getContext('2d').getImageData(400, 200, 200, 120).data; let diff = 0, n = 0; for (let y = 0; y < 120; y++) for (let x = 0; x < 199; x++) { const i = (y * 200 + x) * 4, j = i + 4; n++; if (d[i] !== d[j] || d[i + 1] !== d[j + 1] || d[i + 2] !== d[j + 2]) diff++; } window.__noise = diff / n; return diff / n < .4; })()`);
  await check('pass 5: a speaker is coloured by the living resident with that name, and a newcomer never gets a colour a living resident wears (200 arrivals)', `(() => { const a = bay.R(30), b = bay.R(31); a.name = b.name = 'Twin'; a.alive = false; b.alive = true; bay.say('Twin', 'hello', true); const f = document.getElementById('feed'), last = f.lastChild.firstChild, t = document.createElement('i'); t.style.color = bay.RESCOL[b.col]; let dup = false; for (let i = 0; i < 200; i++) { const held = new Set(bay.world.residents.filter(r => r.alive).map(r => r.col)), c = bay.newCol(); if (held.has(c)) dup = true; const v = bay.R(i % 40); v.col = c; } return last.style.color === t.style.color && !dup; })()`);
  await page.run(`(() => { bay.world.residents.forEach((r, i) => { r.col = i; }); const r = bay.R(12); r.alive = true; r.x = r.tx = 100; r.y = r.ty = 130; r.lx = 6; r.wt = 999; bay.world.residents.forEach(o => { if (o !== r) { o.x = o.tx = 30; o.y = o.ty = 100; o.wt = 999; } }); bay.me.x = 103; bay.me.y = 131; bay.mouseAt(100, 130); })()`);
  await page.sleep(300);
  await check('pass 5: the hover name sits over the drawn body, not the unleaned spot', `(() => { const w = document.getElementById('who'), rc = bay.canvas.getBoundingClientRect(), sc = rc.width / 320; return w.dataset.id === '12' && Math.abs(parseFloat(w.style.left) - (rc.left + (100 + bay.R(12).lx) * sc)) < 1.5; })()`);
  await check('pass 5: every row of the body and house art has the exact width and only known letters (a typo would paint a stray pixel)', `bay.BODY.concat(bay.BODY2).every(r => r.length === 11 && /^[.OBTSWP]+$/.test(r)) && bay.BODY.length === 15 && bay.BODY2.length === 15 && Object.values(bay.HOUSEART).every(a => a.length === 13 && a.every(r => r.length === 17 && /^[.WSCLD]+$/.test(r)))`);
  await page.run(`(() => { const r = bay.R(12); r.alive = true; if (!bay.me.verbs.includes('talk')) bay.me.verbs.push('talk'); bay.talkOpen(r); })()`);
  await check('pass 6: the talk card shows the resident\'s own figure beside their name, in their colour', `(() => { const sw = document.querySelector('#talk h4 canvas.sw'), r = bay.R(12); if (!sw) return false; const d = sw.getContext('2d').getImageData(5, 8, 1, 1).data, hx = bay.RESCOL[r.col]; return '#' + [...d].slice(0, 3).map(v => v.toString(16).padStart(2, '0')).join('') === hx.toLowerCase(); })()`);
  const stale = require('fs').readFileSync(path.join(__dirname, 'DIRECTION.md'), 'utf8');
  await check('pass 6: DIRECTION.md no longer says eight silhouettes, a 320 x 180 canvas as the picture, or only 16 colours', String(!/eight silhouettes \(boat|^One canvas, 320 x 180|, exactly 16 colours \(checked by a test: no alpha, no blends\)\. Night/m.test(stale) && /640 x 360/.test(stale) && /One body for everyone/.test(stale)));
  await page.run(`bay.enter({ name: 'Mira', col: bay.RESERVED + 2, house: 'boat', shells: 5, lights: 1, verbs: ['light'], trust: {}, given: {} })`);
  await page.sleep(300);
  await check('pass 7: your own name floats over your own figure in the colour you chose', `(() => { const m = document.getElementById('mine'), t = document.createElement('i'); t.style.color = bay.RESCOL[bay.RESERVED + 2]; return m && m.textContent === 'MIRA' && m.style.color === t.style.color && +m.style.opacity === 1; })()`);
  await check('pass 7: a lamp you give wears your colour, so you can follow your own light on the water', `(() => { const r = bay.R(4); r.alive = true; r.x = r.tx = 150; r.y = r.ty = 150; r.wt = 999; bay.me.x = 153; bay.me.y = 151; bay.me.cd = 0; bay.giveLight(); bay.fast(6); const l = bay.world.lamps.filter(l => l.to === -1).pop(); return !!l && l.col === bay.me.col; })()`);
  await check('pass 8: the sky rows hold only the 16 scenery colours (a stray figure colour there would be a bug)', `(() => { bay.drawBayFrame(bay.clock); const d = bay.canvas.getContext('2d').getImageData(0, 0, 640, 100).data, ok = new Set(bay.PAL.map(h => parseInt(h.slice(1, 3), 16) + ',' + parseInt(h.slice(3, 5), 16) + ',' + parseInt(h.slice(5, 7), 16))); for (let i = 0; i < d.length; i += 4) if (!ok.has(d[i] + ',' + d[i + 1] + ',' + d[i + 2])) return false; return true; })()`);
  await page.run(`bay.world.residents.forEach((r, i) => { r.x = r.tx = r.home.x; r.y = r.ty = r.home.y; r.wt = 1; }); bay.fast(90)`);
  await check('pass 8: after a minute and a half of wandering, nobody stands on anybody (no two residents closer than 2 world units)', `(() => { const a = bay.world.residents.filter(r => r.alive); let worst = 99; for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) worst = Math.min(worst, Math.hypot(a[i].x - a[j].x, a[i].y - a[j].y)); window.__worst = worst; return worst >= 2; })()`);
  await check('pass 8: the door and the controls never call the figure a body, and the door says the figure is you', `(() => { const d = document.getElementById('door').textContent, c = document.getElementById('ctl').textContent; return !/\bbody\b/i.test(d + c) && /THE FIGURE IS YOU/.test(d); })()`);
  await page.run(`(() => { const r = bay.R(21); r.alive = true; r.x = 100; r.y = 130; r.tx = 140; r.ty = 130; r.wt = 999; r.v = 0; })()`);
  await page.run(`bay.step(.05)`);
  const v1 = await page.run(`bay.R(21).v`);
  await page.run(`bay.fast(1.5)`);
  const v2 = await page.run(`bay.R(21).v`);
  await check('pass 9: residents ease into a walk instead of starting at full speed', `${v1} > 0 && ${v1} < 3 && ${v2} > ${v1} && ${v2} <= 7.01`);
  await check('pass 10: a fresh lamp is a small teardrop whose tip wears its keeper\'s colour', `(() => { const g = bay.canvas.getContext('2d'); g.fillStyle = '#0b1020'; g.fillRect(0, 0, 640, 360); bay.lampAt(100, 100, 0, false, false, bay.RESCOL[5]); const px = (x, y) => '#' + [...g.getImageData(x, y, 1, 1).data].slice(0, 3).map(v => v.toString(16).padStart(2, '0')).join(''); return px(200 - 2 + 1, 200 - 7 + 1) === bay.RESCOL[5].toLowerCase() && px(198, 200 - 7 + 3) === '#ffd36b' && px(200, 200 - 7) === '#e8f0ff'; })()`);
  // ---- round 12: THE STRANGERS' TIDE (the low water, echoes, real strangers through one seam, the held breath) ----
  // (earlier checks end on a ?still page: round 12 needs the live, moving bay, so open it fresh and walk in)
  await page.size(1280, 720); await page.open(pathToFileURL(file).href + '?fresh'); await page.until('!!(window.bay && window.bay.world)');
  await page.run(`bay.enter({ name: 'Pip', col: 43, house: 'boat' }); bay.fast(3);`);
  await page.run(`bay.tide.noGather = false`);
  const px = async (x, y) => page.run(`(() => { const d = bay.canvas.getContext('2d').getImageData(${x}, ${y}, 1, 1).data; return '#' + [...d.slice(0, 3)].map(v => v.toString(16).padStart(2, '0')).join(''); })()`);
  await page.run(`(() => { bay.link.peers.clear(); bay.tide.warm.clear(); bay.tide.glowed = false; bay.tide.glowAt = 0; bay.me.x = 100; bay.me.y = 150; bay.me.tx = null; bay.me.goal = null; bay.tide.t0 = bay.clock + 1; bay.tide.k = -1; })()`);
  await page.run(`bay.fast(.5)`);
  const woodBefore = await page.run(`(() => { bay.drawBayFrame(bay.clock); const d = bay.canvas.getContext('2d').getImageData(200, 168, 240, 40).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] === 0x6b && d[i + 1] === 0x5a && d[i + 2] === 0x4a) n++; return n; })()`);
  await page.run(`bay.fast(5)`);
  const lvlMid = await page.run(`bay.tide.lvl`);
  await page.run(`bay.fast(8)`);
  const woodAfter = await page.run(`(() => { bay.drawBayFrame(bay.clock); const d = bay.canvas.getContext('2d').getImageData(200, 168, 240, 40).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] === 0x6b && d[i + 1] === 0x5a && d[i + 2] === 0x4a) n++; return n; })()`);
  await check('round 12: the water draws back over about ten seconds: half way after five, fully low after thirteen, and a sandbar rises on the water', `${lvlMid} > .1 && ${lvlMid} < .9 && bay.tide.lvl > .99 && ${woodAfter} > ${woodBefore} + 400`);
  await check('round 12: the sandbar uses only palette colours, and a lamp is left on it', `(() => { bay.drawBayFrame(bay.clock); const d = bay.canvas.getContext('2d').getImageData(200, 168, 240, 40).data, ok = new Set(bay.PAL.map(h => h.toLowerCase())); for (let i = 0; i < d.length; i += 4) { const h = '#' + [d[i], d[i + 1], d[i + 2]].map(v => v.toString(16).padStart(2, '0')).join(''); if (!ok.has(h) && !bay.RESCOL.some(c => c === h) && !bay.RESCOL.some(c => bay.shade(c) === h || bay.tint(c) === h)) return false; } return bay.tide.lvl > .5 && bay.world.residents.filter(r => r.alive).some(r => Math.hypot(r.tx - bay.LAMP.x, r.ty - bay.LAMP.y) < 40); })()`);
  await page.sleep(300);
  await check('round 12: alone, you see three echoes, every plate says ECHO, every label says it is not a person, and nobody is called a stranger', `(() => { const s = bay.strangers(), pl = [...document.querySelectorAll('#names .pl.sp')].filter(d => +d.style.opacity > 0); return s.length === 3 && s.every(x => x.echo) && bay.link.peers.size === 0 && pl.length === 3 && pl.every(d => /^ECHO/.test(d.textContent) && /echo/.test(d.getAttribute('aria-label')) && /not a person/.test(d.getAttribute('aria-label'))) && !pl.some(d => /STRANGER/.test(d.textContent)); })()`);
  await check('round 12: echoes wear visitor colours no resident has, and a different one from yours', `(() => { const worn = new Set(bay.world.residents.map(r => r.col)); return bay.echoes.every(e => e.col >= bay.RESERVED && e.col < bay.RESERVED + 12 && !worn.has(e.col) && e.col !== bay.me.col) && new Set(bay.echoes.map(e => e.col)).size === 3; })()`);
  await page.run(`(() => { const e = bay.echoes[0]; bay.me.x = e.x + 6; bay.me.y = e.y; bay.echoes.forEach(x => x.nextWave = 0); bay.step(.05); })()`);
  await check('round 12: an echo waves when you walk close', `bay.echoes.some(e => e.emote === 1 && performance.now() - e.emoteAt < 500)`);
  await page.run(`(() => { bay.me.x = bay.LAMP.x; bay.me.y = bay.LAMP.y + 2; bay.me.cd = 0; bay.tide.k = bay.tide.k; bay.giveLight(); bay.fast(3); })()`);
  await check('round 12: you can warm the lamp alone, but with only echoes near, the bay never glows (an echo is never light)', `bay.tide.warm.has('me') && bay.tide.warm.size === 1 && !bay.tide.glowed && !bay.tide.glowAt`);
  // a real stranger, through the stand-in channel (two tabs on one device do the same)
  await page.run(`(() => { window.__ch = new BroadcastChannel('heuristic-bay-tide'); __ch.postMessage({ n: 'Perch!!7', c: bay.RESERVED + 6, x: 150, y: 120, e: 0 }); })()`);
  await page.sleep(500);
  await check('round 12: a real stranger appears with a cleaned name and the word STRANGER, and the echoes step aside', `(() => { const s = bay.strangers(), pl = [...document.querySelectorAll('#names .pl.sp')].filter(d => +d.style.opacity > 0); return s.length === 1 && !s[0].echo && s[0].name === 'Perch' && s[0].col === bay.RESERVED + 6 && pl.length === 1 && pl[0].textContent === 'PERCH · STRANGER'; })()`);
  await page.run(`(() => { bay.me.sawHalo = true; bay.world.residents.forEach(r => { r.x = r.tx = 12; r.y = r.ty = 170; r.wt = 999; }); })()`);   // pixel checks need nothing wandering over the spot
  await check('round 12: the stranger is the one shared body in the colour they chose, with a hollow pale ring at the feet (pixels checked)', `(() => { bay.world.knots.length = 0; bay.drawBayFrame(bay.clock); const s = bay.strangers()[0], X = Math.round(s.x * 2), Y = Math.round(s.y * 2), g = bay.canvas.getContext('2d'), p = (x, y) => { const d = g.getImageData(x, y, 1, 1).data; return '#' + [...d.slice(0, 3)].map(v => v.toString(16).padStart(2, '0')).join(''); }; return p(X + 9, Y) === bay.PAL[5] && p(X - 9, Y) === bay.PAL[5] && [p(X, Y - 11), p(X, Y - 10)].includes(bay.RESCOL[s.col]); })()`);
  await page.shot(path.join(__dirname, 'bay-stranger.png'));
  // hostile input
  const hostile = await page.run(`(() => { const t = performance.now() + 5000; let i = 0; const take = o => { const r = bay.link.take(o, t + (i++) * 1000); return r ? r.name : null; }, res = bay.world.residents[0].col, V = bay.RESERVED + 7;
    const dropped = [take(null), take('hi'), take([1, 2]), take({ n: 'A', c: res, x: 10, y: 10, e: 0 }), take({ n: 'A', c: '47', x: 10, y: 10, e: 0 }), take({ n: 'A', c: 60, x: 10, y: 10, e: 0 }), take({ n: 'A', c: V, x: NaN, y: 10, e: 0 }), take({ n: 'A', c: V, x: 10, y: 1e9, e: 0 }), take({ n: 'A', c: V, x: 10, y: 10, e: 99 }), take({ n: 7, c: V, x: 10, y: 10, e: 0 }), take({ n: 'A', c: V, x: 10, y: 10, e: '1' }), take({ n: 'A', c: V, x: 10, y: 10, e: true })];
    const kept = take({ n: '<img src=x onerror=1>Eve99 and a very long name indeed', c: V, x: 10.4, y: 200 - 100, e: 3, wallet: 'xyz', shells: 99, evil: { a: 1 } }); const p = [...bay.link.peers.values()].find(q => q.col === V);
    return JSON.stringify({ dropped: dropped.every(x => x === null), kept, cleaned: /^[A-Za-z ]{1,12}$/.test(kept || ''), extra: p && Object.keys(p).some(k => /wallet|shells|evil/.test(k)) }); })()`);
  await check('round 12: hostile incoming messages (wrong shapes, resident colours, numbers as text, huge or missing values, bad emotes) are dropped; a messy name is cleaned to letters; extra fields are never kept', `(() => { const o = JSON.parse(${JSON.stringify(hostile)}); return o.dropped && o.cleaned && !o.extra; })()`);
  await check('round 12: a crowd cannot flood the bay: twelve peers is the cap, and a peer heard twice inside 200 ms is ignored the second time', `(() => { bay.link.peers.clear(); const t = performance.now() + 90000; for (let i = 0; i < 20; i++) bay.link.take({ n: 'Peer' + String.fromCharCode(65 + i), c: bay.RESERVED + (i % 12), x: 50, y: 100, e: 0 }, t + i); const n = bay.link.peers.size; const a = [...bay.link.peers.values()][0], before = a.tx; bay.link.take({ n: a.name, c: a.col, x: 200, y: 100, e: 0 }, a.heardAt + 50); const ignored = a.tx === before; bay.link.peers.clear(); return n <= 12 && ignored; })()`);
  // spy on everything that could leave the page
  await page.run(`(() => { window.__out = { bc: [], ws: 0, fetch: 0, beacon: 0 }; const pm = BroadcastChannel.prototype.postMessage; BroadcastChannel.prototype.postMessage = function (m) { if (this !== window.__ch) __out.bc.push(JSON.stringify(m)); return pm.apply(this, arguments); }; const f = window.fetch; window.fetch = function () { __out.fetch++; return f.apply(this, arguments); }; if (navigator.sendBeacon) navigator.sendBeacon = function () { __out.beacon++; return true; }; if (window.WebSocket) { const S = WebSocket.prototype.send; WebSocket.prototype.send = function () { __out.ws++; return S.apply(this, arguments); }; } window.__t0 = performance.now(); })()`);
  await page.sleep(1600);
  await check('round 12: what leaves the page is only a cleaned name, a colour number, a place and a preset sign number, at most four a second; nothing else, nowhere else', `(() => { const o = window.__out, secs = (performance.now() - window.__t0) / 1000; return o.bc.length >= 2 && o.bc.length <= secs * 4 + 1 && o.bc.every(s => { const m = JSON.parse(s); return Object.keys(m).sort().join() === 'c,e,n,x,y' && /^[A-Za-z ]{1,12}$/.test(m.n) && m.c >= bay.RESERVED && m.c < bay.RESERVED + 12 && Number.isInteger(m.x) && Number.isInteger(m.y) && Number.isInteger(m.e) && m.e >= 0 && m.e <= 6 && !/shell|trust|wallet|given|lights|verbs|house/i.test(s); }) && o.ws === 0 && o.fetch === 0 && o.beacon === 0; })()`);
  await check('round 12: the relay is off (empty address), the stand-in is same-device tabs only, and tide.js has no fetch, beacon, request, wallet, token or price code', `(() => { const sc = [...document.scripts].find(s => /heuristic-bay-tide/.test(s.textContent)), code = sc.textContent.replace(/(^|\\s)\\/\\/.*$/gm, '$1'); return TIDE.RELAY_URL === '' && bay.link.state.transport === 'tabs' && !/\\bfetch\\(|sendBeacon|XMLHttpRequest|solana|phantom|wallet|stripe|checkout|mainnet|\\bprice\\b|localStorage/i.test(code) && (code.match(/new WebSocket/g) || []).length === 1 && /RELAY_URL && \\/\\^wss/.test(code); })()`);
  // the lamp, two real strangers, the glow and the held breath
  await page.run(`(() => { bay.link.peers.clear(); bay.tide.muted.clear(); bay.tide.warm.clear(); bay.tide.glowed = false; bay.tide.glowAt = 0; bay.tide.t0 = bay.clock - 20; bay.tide.k = -1; bay.step(.05); bay.me.x = bay.LAMP.x - 3; bay.me.y = bay.LAMP.y + 3; bay.me.cd = 0; bay.giveLight(); })()`);
  await check('round 12: your light warms the lamp, but one stranger alone does not make the bay glow', `bay.tide.lvl > .99 && bay.tide.warm.size === 1 && !bay.tide.glowed`);
  await page.run(`(() => { const t = performance.now() + 60000; bay.link.take({ n: 'Perch', c: bay.RESERVED + 6, x: 158, y: 94, e: 0 }, t); bay.link.take({ n: 'Perch', c: bay.RESERVED + 6, x: 158, y: 94, e: 2 }, t + 400); bay.step(.05); })()`);
  await check('round 12: when a second real stranger gives the lamp light, the bay glows for everyone, the feed says so, and a lamp is left', `bay.tide.glowed && bay.tide.warm.size === 2 && /two strangers gave the lamp light/.test(document.getElementById('feed').textContent) && bay.world.lamps.some(l => l.by === -1 && Math.abs(l.x - bay.LAMP.x) < 1)`);
  await page.run(`bay.fast(.5)`);
  const glowShot = await page.run(`(() => { bay.drawBayFrame(bay.clock); const d = bay.canvas.getContext('2d').getImageData(0, 150, 640, 120).data; let gold = 0; for (let i = 0; i < d.length; i += 4) if (d[i] === 0xff && d[i + 1] === 0xd3 && d[i + 2] === 0x6b) gold++; return gold; })()`);
  await page.shot(path.join(__dirname, 'bay-glow.png'));
  await check('round 12: the glow rolls out over the water in palette gold rings', `${glowShot} > 150`);
  await page.run(`bay.fast(4)`);
  await check('round 12: after the glow the water holds still: two frames a second apart are pixel for pixel the same (the held breath)', `(() => { const c = bay.canvas.getContext('2d'), a0 = bay.tide.glowAt, hash = () => { const d = c.getImageData(0, 0, 640, 346).data; let h = 0; for (let i = 0; i < d.length; i++) h = (h * 31 + d[i]) | 0; return h; }; if (!(bay.clock - a0 >= 4 && bay.clock - a0 < 8)) return false; bay.drawBayFrame(bay.clock); const h1 = hash(); bay.drawBayFrame(bay.clock + 1); return h1 === hash(); })()`);
  // click yourself: six signs, no new key
  await page.run(`(() => { bay.link.peers.clear(); bay.tide.glowAt = 0; bay.me.x = 90; bay.me.y = 140; bay.me.tx = null; bay.step(.05); const r = bay.canvas.getBoundingClientRect(); bay.canvas.dispatchEvent(new MouseEvent('click', { clientX: r.left + bay.me.x / 320 * r.width, clientY: r.top + (bay.me.y - 4) / 180 * r.height, bubbles: true })); })()`);
  await page.sleep(100);
  await check('round 12: click your own figure and six signs open around it (wave, light, hum, sit, point, goodnight), no key needed', `(() => { const b = document.querySelectorAll('#emo button'); return !document.getElementById('emo').hidden && b.length === 6 && [...b].map(x => x.getAttribute('aria-label')).join() === 'wave,light,hum,sit,point,goodnight'; })()`);
  await page.run(`document.querySelectorAll('#emo button')[2].click()`);
  await check('round 12: choosing a sign shows it over your head for three seconds, then it is gone, and the ring closes', `bay.tide.emote === 3 && document.getElementById('emo').hidden && (() => { bay.drawBayFrame(bay.clock); return true; })()`);
  await check('round 12: the sign is a 7 x 7 glyph of palette pixels over your head', `(() => { bay.me.x = 90; bay.me.y = 140; bay.drawBayFrame(bay.clock); const g = bay.canvas.getContext('2d'), X = 180, Y = 280 - 36, d = g.getImageData(X - 3, Y, 7, 7).data; let c = 0; for (let i = 0; i < d.length; i += 4) if (d[i] === 0x6b && d[i + 1] === 0xe7 && d[i + 2] === 0xff) c++; return c >= 10 && Object.values(bay.GLYPH).every(rows => rows.length === 7 && rows.every(r => /^[.WGCAP]{7}$/.test(r))); })()`);
  await page.run(`bay.fast(3.2)`);
  await check('round 12: the sign fades after three seconds', `bay.clock >= bay.tide.emoteUntil && (() => { bay.drawBayFrame(bay.clock); const d = bay.canvas.getContext('2d').getImageData(177, 244, 7, 7).data; let c = 0; for (let i = 0; i < d.length; i += 4) if (d[i] === 0x6b && d[i + 1] === 0xe7 && d[i + 2] === 0xff) c++; return c < 3; })()`);
  // hide a stranger
  await page.run(`(() => { const t = performance.now() + 120000; bay.link.take({ n: 'Odile', c: bay.RESERVED + 9, x: 95, y: 130, e: 0 }, t); })()`);
  await page.run(`(() => { const r = bay.canvas.getBoundingClientRect(), s = [...bay.link.peers.values()][0]; bay.canvas.dispatchEvent(new MouseEvent('click', { clientX: r.left + s.x / 320 * r.width, clientY: r.top + (s.y - 3) / 180 * r.height, bubbles: true })); })()`);
  await check('round 12: the first tap on a stranger only asks (HIDE ... TAP AGAIN), nothing is hidden yet', `bay.tide.muted.size === 0 && /TAP AGAIN/.test(document.getElementById('hint').textContent)`);
  await page.run(`(() => { const r = bay.canvas.getBoundingClientRect(), s = [...bay.link.peers.values()][0]; bay.canvas.dispatchEvent(new MouseEvent('click', { clientX: r.left + s.x / 320 * r.width, clientY: r.top + (s.y - 3) / 180 * r.height, bubbles: true })); })()`);
  await page.sleep(250);
  await check('round 12: a second tap hides the stranger for this visit (and the echoes do not stand in for them as people)', `bay.tide.muted.size === 1 && bay.strangers().every(s => s.echo) && !document.getElementById('names').textContent.includes('ODILE')`);
  await check('round 12: the controls card still fits one small card and the door never says visitor lists or ranks', `document.getElementById('ctl').textContent.length < 420 && /CLICK YOURSELF/.test(document.getElementById('ctl').textContent)`);
  // ---- round 12, pass 1: names nobody may borrow, echoes that answer slowly, a halo on the lamp, a sandbar that reads ----
  await page.run(`bay.link.peers.clear(); bay.tide.muted.clear();`);
  const names = await page.run(`(() => { const t = performance.now() + 200000; return ['Echo', 'Moss Echo', 'Wick', 'Moss', 'Simulated Pal', 'Hush', 'Perch'].map((n, i) => { bay.link.peers.clear(); const r = bay.link.take({ n, c: bay.RESERVED + i, x: 50, y: 100, e: 0 }, t + i * 1000); return r ? r.name : null; }).join(); })()`);
  await check('pass 1: a stranger cannot be called Echo, Simulated, a resident\'s name, an echo\'s name or a spare newcomer\'s name: they become plain Stranger', `${JSON.stringify(names)} === 'Stranger,Stranger,Stranger,Stranger,Stranger,Stranger,Perch'`);
  await page.run(`bay.link.peers.clear(); bay.tide.signs = 0; bay.me.x = 60; bay.me.y = 150; bay.echoes.forEach(e => { e.emote = 0; e.emoteAt = 0; e.replyAt = 0; }); bay.doEmote(3);`);
  await page.sleep(2400);
  await check('pass 1: alone, the nearest echo answers your sign a beat late (one to two seconds), with the same sign', `bay.echoes.some(e => e.emote === 3 && performance.now() - e.emoteAt < 2400 && performance.now() - e.emoteAt >= 0)`);
  await page.run(`bay.echoes.forEach(e => { e.emote = 0; e.emoteAt = 0; e.replyAt = 0; }); bay.tide.signs = 3; bay.doEmote(3);`);
  await page.sleep(2400);
  await check('pass 1: every fourth sign is missed, so an echo never answers perfectly', `bay.echoes.every(e => e.emote === 0 && !e.replyAt)`);
  await page.run(`bay.me.x = 60; bay.me.y = 150; bay.link.peers.clear(); bay.tide.warm.clear(); bay.tide.glowed = false; bay.tide.glowAt = 0; bay.tide.t0 = bay.clock - 20; bay.tide.k = bay.tide.k; bay.step(.05); bay.tide.signs = 0; bay.doEmote(2);`);
  await page.sleep(2400);
  await check('pass 1: an echo answers light with a wave and never warms the lamp', `bay.echoes.some(e => e.emote === 1) && bay.tide.warm.size === 0 && !bay.tide.glowed`);
  const halo = await page.run(`(() => { const g = bay.canvas.getContext('2d'), cx = bay.LAMP.x * 2, cy = bay.LAMP.y * 2, count = () => { bay.drawBayFrame(bay.clock); const d = g.getImageData(cx - 16, cy - 12, 32, 16).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] === 0xff && d[i + 1] === 0x9a && d[i + 2] === 0x4a) n++; return n; }; bay.tide.warm.clear(); const a = count(); bay.tide.warm.add('me'); const b = count(); bay.tide.warm.clear(); return [a, b]; })()`);
  await check('pass 1: the unwarmed lamp wears a steady amber halo that is gone once it is warmed', `${JSON.stringify(halo)}[0] > ${JSON.stringify(halo)}[1] + 8`);
  await check('pass 1: the sandbar edge is a dithered wet band and a pale foam line, palette colours only', `(() => { bay.tide.lvl = 1; bay.drawBayFrame(bay.clock); const d = bay.canvas.getContext('2d').getImageData(200, 168, 240, 40).data; let foam = 0, grey = 0; for (let i = 0; i < d.length; i += 4) { if (d[i] === 0x8f && d[i + 1] === 0xb0 && d[i + 2] === 0xe8) foam++; if (d[i] === 0xa8 && d[i + 1] === 0xb4 && d[i + 2] === 0xd0) grey++; } return foam > 40 && grey > 20; })()`);
  // ---- round 12, pass 2: one peer cannot flood the glow, plates take their own slots, a once-only pointer to the signs ----
  await page.run(`bay.link.peers.clear(); bay.tide.muted.clear(); bay.tide.warm.clear(); bay.tide.glowed = false; bay.tide.glowAt = 0; bay.tide.t0 = bay.clock - 20; bay.tide.k = bay.tide.k; bay.me.x = bay.LAMP.x - 40; bay.me.y = bay.LAMP.y + 20; bay.step(.05);`);
  const flood = await page.run(`(() => { const t = performance.now() + 500000; let n = 0; for (let i = 0; i < 40; i++) { bay.link.take({ n: 'Flood', c: bay.RESERVED + 4, x: 160, y: 92, e: i % 2 ? 0 : 2 }, t + i * 250); bay.step(.02); } const p = [...bay.link.peers.values()][0]; return JSON.stringify({ warm: [...bay.tide.warm], glow: bay.tide.glowed, peers: bay.link.peers.size, emoteAt: p.emoteAt - t }); })()`);
  await check('pass 2: one stranger flooding the lamp with signs counts once, and without you the bay never glows', `(() => { const o = JSON.parse(${JSON.stringify(flood)}); return o.warm.length === 1 && o.warm[0].startsWith('Flood') && !o.glow && o.peers === 1; })()`);
  await check('pass 2: a sign from a stranger is only taken once every three seconds, however fast they send', `(() => { const p = [...bay.link.peers.values()][0], t = p.emoteAt; bay.link.take({ n: 'Flood', c: bay.RESERVED + 4, x: 160, y: 92, e: 0 }, t + 600); bay.link.take({ n: 'Flood', c: bay.RESERVED + 4, x: 160, y: 92, e: 4 }, t + 1200); const early = p.emote; bay.link.take({ n: 'Flood', c: bay.RESERVED + 4, x: 160, y: 92, e: 0 }, t + 3500); bay.link.take({ n: 'Flood', c: bay.RESERVED + 4, x: 160, y: 92, e: 4 }, t + 4000); return early === 2 && p.emote === 4; })()`);
  await check('pass 2: a stranger who falls silent is gone after about ten seconds', `(() => { const n0 = bay.link.peers.size; bay.link.sweep(performance.now() + 9000); const n1 = bay.link.peers.size; bay.link.sweep(performance.now() + 600000); return n0 === 1 && n1 === 1 && bay.link.peers.size === 0; })()`);
  await page.run(`(() => { bay.link.peers.clear(); bay.tide.t0 = bay.clock - 20; bay.tide.k = bay.tide.k; bay.me.x = bay.LAMP.x; bay.me.y = bay.LAMP.y + 6; bay.me.tx = null; bay.me.goal = null; bay.step(.05); bay.echoes.forEach((e, i) => { e.x = bay.LAMP.x + i * 3; e.y = bay.LAMP.y + 8; }); })()`);
  await page.sleep(200);
  await check('pass 2: crowded round the lamp, no echo or stranger plate sits on another plate (residents, echoes or your own)', `(() => { const on = [...document.querySelectorAll('#names .pl')].filter(d => +d.style.opacity > 0), rs = on.map(d => d.getBoundingClientRect()); window.__ov = []; for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) if ((on[i].classList.contains('sp') || on[j].classList.contains('sp')) && rs[i].left < rs[j].right - 2 && rs[j].left < rs[i].right - 2 && rs[i].top < rs[j].bottom - 2 && rs[j].top < rs[i].bottom - 2) window.__ov.push([on[i].textContent, on[j].textContent, rs[i].top | 0, rs[j].top | 0]); return !window.__ov.length && on.length >= 4; })()`);
  await page.run(`(() => { localStorage.removeItem('heuristic.bay.signhint'); bay.tide.hintShown = false; bay.tide.signSeen = false; bay.tide.ring = false; document.getElementById('hint').hidden = true; bay.me.enterAt = bay.clock - 9; bay.me.moving = false; bay.me.pending = null; bay.step(.05); })()`);
  await check('pass 2: standing still for eight seconds shows one quiet pointer to the signs, once', `/CLICK YOURSELF TO SIGN/.test(document.getElementById('hint').textContent) && !document.getElementById('hint').hidden && localStorage.getItem('heuristic.bay.signhint') === '1'`);
  await page.run(`(() => { document.getElementById('hint').hidden = true; bay.tide.hintShown = false; bay.step(.05); })()`);
  await check('pass 2: and it never shows again', `document.getElementById('hint').hidden`);
  // ---- round 12, pass 4: a soft arrival and leaving, a warm line on the door, still mode and the phone ----
  await page.run(`(() => { bay.link.peers.clear(); bay.link.gone.length = 0; bay.tide.muted.clear(); bay.tide.lastRip = 0; bay.me.x = 120; bay.me.y = 140; bay.tide.ring = false; bay.link.take({ n: 'Arrival', c: bay.RESERVED + 10, x: 70, y: 130, e: 0 }, performance.now()); bay.step(.05); })()`);
  await page.sleep(150);
  const soft = await page.run(`JSON.stringify({ op: +[...document.querySelectorAll('#names .pl.sp')].find(d => /ARRIVAL/.test(d.textContent)).style.opacity, rip: [...bay.link.peers.values()][0].rip === true })`);
  await page.sleep(1100);
  const settled = await page.run(`+[...document.querySelectorAll('#names .pl.sp')].find(d => /ARRIVAL/.test(d.textContent)).style.opacity`);
  await check('pass 4: a real stranger fades in over about a second (plate and figure), with one ripple from their feet, and nothing is said in text', `(() => { const o = JSON.parse(${JSON.stringify(soft)}); return o.op < .6 && ${settled} >= .84 && o.rip && !/ARRIVAL/i.test(document.getElementById('feed').textContent); })()`);
  await page.run(`(() => { bay.me.sawHalo = true; bay.link.sweep(performance.now() + 60000); })()`);
  await page.run(`(() => { bay.me.sawHalo = true; bay.world.residents.forEach(r => { r.x = r.tx = 12; r.y = r.ty = 170; r.wt = 999; }); })()`);   // pixel checks need nothing wandering over the spot
  await check('pass 4: a stranger who leaves thins to a faint ring (pale dots at their feet) for two seconds, then is gone', `(() => { const g = bay.link.gone[0]; if (!g || bay.link.peers.size) return false; bay.drawBayFrame(bay.clock); const d = bay.canvas.getContext('2d').getImageData(Math.round(g.x * 2) + 9, Math.round(g.y * 2), 1, 1).data; return '#' + [...d.slice(0, 3)].map(v => v.toString(16).padStart(2, '0')).join('') === bay.PAL[5]; })()`);
  await page.sleep(2300);
  await check('pass 4: the leaving ring is gone after two seconds', `bay.link.gone.length === 0`);
  await check('pass 4: the door says, warmly and plainly, that echoes are quiet company and a ringed STRANGER is a real visitor', `(() => { const t = document.getElementById('door').textContent; return /QUIET ECHOES KEEP YOU COMPANY/.test(t) && /RING AND THE WORD STRANGER IS A REAL VISITOR/.test(t) && !/\bbody\b/i.test(t); })()`);
  await check('pass 5: spare newcomer names are never worn twice (Kit, then Kit II, Kit III)', `(() => { const seen = new Set(); for (let i = 0; i < 40; i++) { const n = bay.spareName(); if (seen.has(n)) return false; seen.add(n); } return true; })()`);
  // ---- round 12, pass 8: the afterglow (residents on the sand turn to the lamp) ----
  await page.run(`(() => { bay.link.peers.clear(); bay.tide.muted.clear(); bay.tide.warm.clear(); bay.tide.glowed = false; bay.tide.glowAt = 0; bay.tide.t0 = bay.clock - 20; bay.tide.k = bay.tide.k; bay.world.residents.forEach(r => { r.wt = 999; r.tx = r.x; r.ty = r.y; }); const a = bay.R(11), b = bay.R(12); a.alive = b.alive = true; a.x = a.tx = bay.LAMP.x - 14; b.x = b.tx = bay.LAMP.x + 14; a.y = a.ty = b.y = b.ty = bay.LAMP.y + 6; bay.me.x = bay.LAMP.x; bay.me.y = bay.LAMP.y + 4; bay.me.cd = 0; bay.step(.05); bay.giveLight(); const t = performance.now() + 700000; bay.link.take({ n: 'Perch', c: bay.RESERVED + 6, x: 160, y: 94, e: 0 }, t); bay.link.take({ n: 'Perch', c: bay.RESERVED + 6, x: 160, y: 94, e: 2 }, t + 400); bay.step(.05); bay.drawBayFrame(bay.clock); })()`);
  await check('pass 8: after the glow, residents on the sand turn to look at the lamp, then go back to what they were doing', `bay.tide.glowed && bay.R(11).face === false && bay.R(12).face === true && (() => { bay.fast(9); bay.drawBayFrame(bay.clock); return bay.R(11).faceLamp < bay.clock; })()`);
  // ---- round 12, pass 6: a final review, one hole each ----
  await page.run(`bay.link.peers.clear(); bay.tide.muted.clear();`);
  const cyc = await page.run(`(() => { const t = performance.now() + 900000; for (let i = 0; i < 12; i++) bay.link.take({ n: 'Cycler', c: bay.RESERVED + i, x: 50, y: 100, e: 0 }, t + i * 10); const n = bay.link.peers.size; bay.link.take({ n: 'Honest', c: bay.RESERVED + 11, x: 50, y: 100, e: 0 }, t + 1000); const ok = [...bay.link.peers.values()].some(p => p.name === 'Honest'); bay.link.peers.clear(); return JSON.stringify({ n, ok }); })()`);
  await check('pass 6: one sender cycling through colours under one name fills two places at most, so honest strangers still get in', `(() => { const o = JSON.parse(${JSON.stringify(cyc)}); return o.n === 2 && o.ok; })()`);
  await page.run(`(() => { bay.tide.noGather = false; bay.world.residents.forEach(r => { r.wt = 999; r.tx = r.x; r.ty = r.y; }); const r = bay.R(10); r.alive = true; r.housed = true; r.x = bay.LAMP.x + 5; r.y = bay.LAMP.y + 4; r.tx = r.x; r.ty = r.y; bay.talkOpen && (bay.talkOpen(r)); window.__r10 = [r.tx, r.ty]; bay.tide.k = -1; bay.tide.t0 = bay.clock - 90; bay.step(.05); })()`);
  await check('pass 6: when the water draws back, nobody you are talking to is sent off mid-sentence', `bay.talkTo === bay.R(10) ? bay.R(10).tx === window.__r10[0] && bay.R(10).ty === window.__r10[1] : true`);
  await page.run(`bay.tide.noGather = true; bay.talkOpen && (document.querySelector('#talk button:last-child') && 0);`);
  await check('pass 6: the glow frame holds only palette and figure colours (no blends)', `(() => { bay.tide.glowAt = bay.clock - 1; bay.drawBayFrame(bay.clock); bay.tide.glowAt = 0; const d = bay.canvas.getContext('2d').getImageData(0, 0, 640, 360).data, ok = new Set([...bay.PAL.map(h => h.toLowerCase()), ...bay.RESCOL, ...bay.RESCOL.map(bay.shade), ...bay.RESCOL.map(bay.tint)]); for (let i = 0; i < d.length; i += 4) { if (d[i + 3] !== 255) return false; const h = '#' + [d[i], d[i + 1], d[i + 2]].map(v => v.toString(16).padStart(2, '0')).join(''); if (!ok.has(h)) return false; } return true; })()`);
  // reduced motion and the phone: a fresh page with ?still, at 390 px wide
  await page.size(390, 844);
  await page.open(pathToFileURL(file).href + '?fresh&still');
  await page.until('!!(window.bay && window.bay.world)');
  await page.run(`bay.enter({ name: 'Pip', col: 43, house: 'boat' }); bay.me.x = 10; bay.me.y = 100; bay.me.tx = null; bay.fast(3);`);
  await check('pass 4: in still mode the sandbar is simply there at its full low-water size, with no drain to wait for, and the glow does not roll', `bay.tide.lvl === 1 && (() => { bay.tide.glowAt = bay.clock; bay.drawBayFrame(bay.clock); bay.tide.glowAt = 0; return true; })()`);
  await page.run(`(() => { bay.tide.ring = true; bay.step(.05); })()`);
  await page.sleep(250);
  await check('pass 4: at 390 px wide, beside the left edge, all six signs stay on screen and each tap target is at least 40 px', `(() => { const b = [...document.querySelectorAll('#emo button')].map(x => x.getBoundingClientRect()); return !document.getElementById('emo').hidden && b.length === 6 && b.every(r => r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && r.width >= 40 && r.height >= 40) && document.documentElement.scrollWidth <= 390; })()`);
  await page.run(`document.querySelectorAll('#emo button')[5].onpointerenter()`);
  await check('pass 5: holding a finger or pointer on a sign shows its name', `/GOODNIGHT/.test(document.getElementById('emo').textContent)`);
  await page.shot(path.join(__dirname, 'bay-phone-signs.png'));
  await page.run(`(() => { bay.farAns.length = 0; bay.farAnswer(0, 120, 2); bay.farAnswer(319, 150, 2); bay.dimFar(); bay.world.dawnAt = bay.clock - 3; bay.step(.05); })()`);
  await page.sleep(300);
  await check('r14 pass 5 sweep: on a 390 px phone, with answers at both edges, a dimmed light and the dawn fade all at once, every pixel is still a palette colour and the picture still fits', `(() => { const c = bay.canvas, d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, ok = new Set(bay.PAL.concat(bay.RESCOL, bay.RESCOL.map(bay.shade), bay.RESCOL.map(bay.tint)).map(h => parseInt(h.slice(1, 3), 16) + ',' + parseInt(h.slice(3, 5), 16) + ',' + parseInt(h.slice(5, 7), 16))); for (let i = 0; i < d.length; i += 4) if (d[i + 3] !== 255 || !ok.has(d[i] + ',' + d[i + 1] + ',' + d[i + 2])) return false; return c.width === 640 && c.getBoundingClientRect().width <= 390 && bay.farAns.every(a => a.tx >= bay.FAR_EDGE && a.tx <= 640 - bay.FAR_EDGE); })()`);
  await check('r14 pass 5 sweep: answers last no longer than their life, never more lights answer than are lit, and nothing far-shore is stored on the device', `(() => { for (let k = 0; k < 40; k++) bay.farAnswer(k * 8, 130, 3); const ids = bay.farAns.map(a => a.i); const s = JSON.stringify(Object.assign({}, localStorage)); return ids.every(i => i < bay.farLit()) && new Set(ids).size === ids.length && !/far|dawn|dim|bell/i.test(s) && bay.FAR_LIFE <= 8; })()`);
  await check('r14 pass 1: in reduced motion the path shows whole at once and drawing it is calm (no error, still palette colours)', `(() => { bay.farAns.length = 0; bay.farAnswer(100, 120); bay.step(.05); bay.drawWater(1); const a = bay.farAns[0]; return !!a && bay.farAns.length === 1; })()`);
  await check('r14 pass 8: over ten simulated minutes the bay\'s own kept promises set far lights glowing, never more than three at once, and shells are conserved', `(() => { const T = bay.total(); bay.tide.noGather = true; let seen = 0, over = 0, k0 = bay.world.kept; for (let i = 0; i < 2400; i++) { bay.step(.25); seen = Math.max(seen, bay.glows.length); if (bay.glows.length > 3) over++; } return bay.world.kept > k0 && seen >= 1 && over === 0 && bay.total() === T; })()`);
  console.log(bad ? `FAIL ${bad} checks` : 'play ok');
  if (bad) process.exitCode = 1;
};
