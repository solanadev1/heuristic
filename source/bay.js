// HEURISTIC · THE BAY (council round 10). A night bay of AI residents (seeded, scripted, never a live model call).
// Promises are the only light. Every pixel is one of 16 palette colours (no alpha, no gradients), checked by test-play.js.
(() => {
  const $ = id => document.getElementById(id);
  const W = 320, H = 180, CW = 640, CH = 360, WATER = 78, STILL = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || /[?&]still\b/.test(location.search);   // the world lives on 320x180; it is drawn on 640x360. ?still turns motion off by hand too
  const PAL = ['#0b1020', '#141c3a', '#1d2a58', '#2c4486', '#4e6fb8', '#8fb0e8', '#e8f0ff', '#ffd36b', '#ff9a4a', '#e5525e', '#9a4a8a', '#6be7ff', '#4fd6a0', '#6b5a4a', '#2a2438', '#a8b4d0'];
  const [NIGHT, DEEP, MID, LIGHTW, GLOW, PALE, WHITE, GOLD, AMBER, RED, PLUM, CYAN, GREEN, WOOD, SHORE, GREY] = PAL.map((_, i) => i);
  const cv = $('bay'), g = cv.getContext('2d');
  const hexOf = c => typeof c === 'string' ? c : PAL[c];
  const pn = (c, x, y, w = 1, h = 1) => { g.fillStyle = hexOf(c); g.fillRect(x | 0, y | 0, w, h); };   // one native pixel is the unit
  const seed = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const rnd = seed(1010), live = seed(77);   // the world is the same every visit; its life uses its own seed
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // ---- colours: the scenery has exactly the 16 above. Every figure has one colour of its own from this second tier, picked once so that
  // no two are close (greedy farthest-point in CIELAB) and all are light enough to read against the night water ----
  const labToHex = (L, a, b) => {
    let y = (L + 16) / 116, x = a / 500 + y, z = y - b / 200; const f = t => t * t * t > .008856 ? t * t * t : (t - 16 / 116) / 7.787; x = .95047 * f(x); y = f(y); z = 1.08883 * f(z);
    const lin = [3.2406 * x - 1.5372 * y - .4986 * z, -.9689 * x + 1.8758 * y + .0415 * z, .0557 * x - .2040 * y + 1.0570 * z];
    if (lin.some(v => v < -.002 || v > 1.002)) return null;
    return '#' + lin.map(v => { v = Math.min(1, Math.max(0, v)); const s = v <= .0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - .055; return Math.round(s * 255).toString(16).padStart(2, '0'); }).join('');
  };
  const hexToLab = h => {
    const c = [1, 3, 5].map(i => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); });
    const X = (c[0] * .4124 + c[1] * .3576 + c[2] * .1805) / .95047, Y = c[0] * .2126 + c[1] * .7152 + c[2] * .0722, Z = (c[0] * .0193 + c[1] * .1192 + c[2] * .9505) / 1.08883, f = t => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;
    return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))];
  };
  const dE = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  const POOL = 72, RESERVED = 40;   // 0-39 the first forty residents; 40-51 offered to visitors at the door; 52-71 newcomers
  const RESCOL = (() => {
    const cand = []; for (const L of [64, 72, 80, 88]) for (const C of [28, 46, 64, 84]) for (let h = 0; h < 360; h += 10) { const hx = labToHex(L, C * Math.cos(h * Math.PI / 180), C * Math.sin(h * Math.PI / 180)); if (hx) cand.push({ hx, lab: hexToLab(hx) }); }
    const out = [cand.reduce((a, b) => b.lab[1] ** 2 + b.lab[2] ** 2 > a.lab[1] ** 2 + a.lab[2] ** 2 ? b : a)], dist = cand.map(c => dE(c.lab, out[0].lab));
    while (out.length < POOL) { let bi = 0; for (let i = 1; i < cand.length; i++) if (dist[i] > dist[bi]) bi = i; out.push(cand[bi]); for (let i = 0; i < cand.length; i++) dist[i] = Math.min(dist[i], dE(cand[i].lab, cand[bi].lab)); }
    return out.map(c => c.hx);
  })();
  const shade = hx => '#' + [1, 3, 5].map(i => Math.round(parseInt(hx.slice(i, i + 2), 16) * .62).toString(16).padStart(2, '0')).join('');
  const tint = hx => '#' + [1, 3, 5].map(i => Math.round(parseInt(hx.slice(i, i + 2), 16) + (255 - parseInt(hx.slice(i, i + 2), 16)) * .38).toString(16).padStart(2, '0')).join('');   // a lighter top edge on every figure
  const resHex = r => RESCOL[r.col];

  // ---- the one body: every figure, residents and visitors alike, is this 11 x 15 shape in its own colour. O outline, B body, S shade, W eye, P pupil ----
  const BODY = ['...OOOOO...', '..OBTTBBO..', '.OBTTBBBBO.', '.OBBBBBBBO.', '.OBBBBBBBO.', '..OBBBBBO..', '...OOOOO...', '..OBBBBBO..', '.OBBBBBBBO.', '.OBBBSBBBO.', '.OBBSSSBBO.', '..OSBBBSO..', '..OBBOBBO..', '.OOO...OOO.', '...........'];
  const BODY2 = BODY.map((row, j) => j === 12 ? '...OBOBO...' : j === 13 ? '..OOO.OOO..' : row);   // the second walking frame
  const bodyImg = (hx, fr, ex, ghost) => {
    const key = `b|${hx}|${fr}|${ex}|${ghost ? 1 : 0}`; let c = imgs.get(key); if (c) return c;
    c = mkCanvas(11, 15); const x = c.getContext('2d'), rows = fr ? BODY2 : BODY, dk = shade(hx);
    for (let j = 0; j < 15; j++) for (let i = 0; i < 11; i++) { const ch = rows[j][i]; if (ch === '.' || ghost && (i + j) % 2) continue; x.fillStyle = ch === 'O' ? PAL[NIGHT] : ch === 'B' ? hx : ch === 'T' ? tint(hx) : dk; x.fillRect(i, j, 1, 1); }
    if (!ghost) { for (const ei of [3, 7]) { const k = ei + ex; x.fillStyle = PAL[WHITE]; x.fillRect(k, 3, 1, 1); x.fillStyle = PAL[NIGHT]; x.fillRect(k, 4, 1, 1); } }   // the eyes look the way they walk
    imgs.set(key, c); return c;
  };
  const imgs = new Map(), mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const HOUSES = { boat: 'a moored boat', lamp: 'a lamp-post', shell: 'a floating shell', room: 'a room on the shore' };
  const HKINDS = Object.keys(HOUSES);
  const pad = rows => Array(13 - rows.length).fill('.................').concat(rows);
  const HOUSEART = {   // 17 x 13 each: W wood, S dark shore, C the owner's colour, L a window or lantern (gold when lit), D a door
    boat: pad(['........W........', '.......WWC.......', '......WWCCC......', '.....WWCCCCC.....', '....WWCCCCCCC....', '........W........', '........W..L.....', 'SSSSSSSSSSSSSSSSS', '.SWWWWWWWWWWWWWS.', '..SWWLLWWLLWWWS..', '...SWWWWWWWWWS...', '....SSSSSSSSS....']),
    lamp: pad(['......CCCCC......', '.....CLLLLLC.....', '.....CLLLLLC.....', '.....CLLLLLC.....', '......SSSSS......', '........S........', '........S........', '........S........', '........S........', '.......WSW.......', '......WWSWW......', '....SSSSSSSSS....']),
    shell: pad(['......CCCCC......', '....CCCCSCCCC....', '...CCSCCCSCCSCC..', '..CCSCCCLCCCSCCC.', '.WWWWWWWWWWWWWWW.', '..SSSSSSSSSSSSS..']),
    room: pad(['.....WWWWWWW.....', '...WWWWWWWWWWW...', '.WWWWWWWWWWWWWWW.', 'CCCCCCCCCCCCCCCCC', 'SSLLLSSSSSSDDDSSS', 'SSLLLSSSSSSDDDSSS', 'SSLLLSSSSSSDDDSSS', 'SSSSSSSSSSSDDDSSS', 'WWWWWWWWWWWWWWWWW']),
  };
  function drawHouse(kind, x, y, col, lit) {   // x, y logical; col an owner's colour (hex or palette index)
    const hx = hexOf(col), key = `h|${kind}|${hx}|${lit ? 1 : 0}`; let c = imgs.get(key);
    if (!c) { c = mkCanvas(17, 13); const k = c.getContext('2d'), art = HOUSEART[kind]; for (let j = 0; j < 13; j++) for (let i = 0; i < 17; i++) { const ch = art[j][i]; if (ch === '.') continue; k.fillStyle = ch === 'W' ? PAL[WOOD] : ch === 'S' ? PAL[SHORE] : ch === 'C' ? hx : ch === 'D' ? hx : lit ? PAL[GOLD] : PAL[GREY]; k.fillRect(i, j, 1, 1); } imgs.set(key, c); }
    g.drawImage(c, n2(x) - 8, n2(y) - 12);
  }


  // ---- the cast: forty AI residents. The first five have names and grudges the council wrote ----
  const NAMES = 'Wick Marl Perrin Odd Ione Tam Ruf Nelle Sibb Corr Lune Vex Hob Ashe Pim Dove Kes Yarrow Bram Fenn Mott Quill Rue Sedge Tarn Ulla Vale Wren Yew Zed Alder Briar Clove Dill Elm Flint Gorse Hazel Isk Jun'.split(' ');
  const SPARE = 'Kit Lark Moss Nib Orrin Pike Quince Rook Sloe Thorn Umber Vesper'.split(' ');
  const HABITS = ['lights a lamp for every promise', 'counts the tide at dawn', 'hums to the herons', 'writes the same letter twice', 'always pays, never on time', 'sleeps through storms', 'collects dropped shells', 'rows in circles when sad', 'tells everyone the weather', 'keeps a ledger in the sand'];
  const FIRST = [  // body, house, reliability, habit
    ['boat', 'boat', .85, 'lights a lamp for every promise'], ['crab', 'shell', .35, 'always pays, never on time'], ['heron', 'lamp', .7, 'counts the tide at dawn'],
    ['fish', 'shell', .6, 'hums to the herons'], ['moth', 'room', .95, 'writes to everyone, twice'],
  ];
  let nextName = 0, spareAt = 0, night = 1, clock = 0, mornAt = 90;
  const world = { residents: [], lamps: [], rings: [], events: [], nights: [], mourned: [], queue: [], pot: 40, faded: 0, kept: 0, broke: 0, repaired: 0, dim: [] };

  function slotXY(i) { const col = i % 8, row = Math.floor(i / 8); return { x: 24 + col * 38 + (rnd() * 14 - 7), y: 92 + row * 15 + (rnd() * 6 - 3) }; }
  function makeResident(i, name) {
    const f = FIRST[i], s = slotXY(i); if (!f) rnd();   // (the old body pick drew one number; kept so the bay stays laid out exactly as before)
    const r = { id: i, name: name || NAMES[i], col: (rnd(), name ? newCol() : i), hk: f ? f[1] : pick(rnd, HKINDS), rel: f ? f[2] : .55 + rnd() * .4,
      habit: f ? f[3] : HABITS[i % HABITS.length], home: s, x: s.x, y: s.y, tx: s.x, ty: s.y, shells: 5, owes: {}, grudge: null, writes: [], conn: .6 + rnd() * .3,
      flick: 0, born: clock, alive: true, housed: true, next: 3 + rnd() * 30, wt: rnd() * 8, trust: 0, said: 0 };
    return r;
  }
  for (let i = 0; i < 40; i++) world.residents.push(makeResident(i));
  nextName = 40;
  for (const r of world.residents) {   // who writes to whom: three or four contacts each; a few are lonely, and fade unless someone writes
    const n = r.id >= 36 ? 0 : 2 + Math.floor(rnd() * 3);
    for (let k = 0; k < n; k++) { const o = Math.floor(rnd() * 40); if (o !== r.id && !r.writes.includes(o)) { r.writes.push(o); if (rnd() < .6 && !world.residents[o].writes.includes(r.id) && o < 36) world.residents[o].writes.push(r.id); } }
    if (r.id >= 36) r.conn = .45 + rnd() * .1;
  }
  const R = id => world.residents[id];
  let colNext = RESERVED + 12;
  function newCol() { if (colNext < POOL) return colNext++; const held = new Set(world.residents.filter(r => r && r.alive).map(r => r.col)), free = c => !held.has(c), m = world.mourned.find(x => free(x.col)); if (m) return m.col; for (let c = RESERVED + 12; c < POOL; c++) if (free(c)) return c; for (let c = 0; c < RESERVED; c++) if (free(c)) return c; return RESERVED + 12; }   // a newcomer gets a colour never worn; only when all are used does a free one return (never one a living resident wears)
  Object.assign(R(0), { grudge: 1 }); R(0).owes[1] = 3; R(0).since = { 1: 1 }; R(0).shells = 2; R(1).shells = 8;   // WICK owes MARL; MARL once sank a promise to WICK
  R(1).grudge = 0; R(2).grudge = 3; R(4).writes = [0, 1, 2, 3, 5, 6, 7]; R(1).writes = [0, 3];
  world.rings.push({ x: R(0).home.x + 12, y: R(0).home.y + 10, a: 1, b: 0, t: -300 });   // an old dark ring between MARL and WICK, left for someone to repair
  world.knots = []; world.lant = []; world.shoreN = 0; world.met = 0; let knotAt = 20;
  const total = () => world.residents.reduce((s, r) => s + (r.alive ? r.shells : 0), 0) + world.pot + me.shells;

  // ---- THE STRANGERS' TIDE (round 12): a nightly low water, a lamp left on the sand, labelled echoes, and strangers who can see each other ----
  // Visitors share only a cleaned name, a colour, a place and one of six preset signs (tide.js). Echoes are scripted, always labelled, and never count as light.
  const LAMP = { x: 160, y: 90 }, EB = { P: 80, DRAIN: 10, LOW: 50, FILL: 60 };   // a cycle of 80 seconds: the water draws back for 10, stays low until 50, fills until 60
  const tide = { lvl: 0, k: -1, t0: null, warm: new Set(), glowAt: 0, glowed: false, told: false, emote: 0, emoteUntil: 0, muted: new Set(), ring: false, signs: 0, noGather: STILL };   // in reduced motion nobody walks out onto the sand
  const link = TIDE.link(c => c >= RESERVED && c < RESERVED + 12 && !world.residents.some(r => r && r.alive && r.col === c), n => !takenNames().has(n.toLowerCase()));   // a colour a resident wears is refused
  const lerp = (a, b, k) => a + (b - a) * k, smooth = v => v * v * (3 - 2 * v);
  const GLYPH = {   // six preset signs, 7 x 7, one palette colour each (W white, G gold, C cyan, A amber, P pale)
    wave: ['.W.W.W.', '.WWWWW.', '.WWWWW.', '..WWW..', '..WWW..', '...W...', '...W...'],
    light: ['...G...', '..GGG..', '..GGG..', '.GGGGG.', '.GGGGG.', '..GGG..', '...W...'],
    hum: ['...CCCC', '...C..C', '...C...', '...C...', '.CCC...', 'CCCC...', '.CC....'],
    sit: ['.......', '.A.....', '.A.....', '.AAAAA.', '.A...A.', '.A...A.', '.......'],
    point: ['...P...', '..PPP..', '.PPPPP.', '...P...', '...P...', '...P...', '...P...'],
    goodnight: ['..WWW..', '.WW....', 'WW.....', 'WW.....', 'WW.....', '.WW....', '..WWW..'],
  };
  const SIGN_TEXT = ['wave', 'light', 'hum', 'sit', 'point', 'goodnight'];
  const echoes = [['Hush', 128, 104, 22, 6, .21, 0], ['Ebb', 196, 100, 18, 5, .17, 2], ['Wade', 162, 118, 30, 7, .13, 4]].map(([name, cx, cy, ax, ay, sp, ph], i) => ({ echo: true, key: 'echo' + i, name, cx, cy, ax, ay, sp, ph, i, x: cx, y: cy, tx: cx, ty: cy, mv: false, fx: 1, emote: 0, emoteAt: 0, nextWave: 0, col: RESERVED }));
  const takenNames = () => new Set([...NAMES, ...SPARE, ...world.residents.map(r => r.name), ...echoes.map(e => e.name)].map(n => n.toLowerCase()));   // names a stranger may not wear
  const mykey = () => TIDE.cleanName(me.name) + '|' + me.col;
  const realPeers = () => [...link.peers.values()].filter(p => p.key !== mykey() && !tide.muted.has(p.key));
  const strangers = () => !me.entered ? [] : realPeers().length ? realPeers() : echoes;   // alone you see echoes; the moment a real stranger is here, they go
  const lampDist = o => Math.hypot(o.x - LAMP.x, o.y - LAMP.y);
  function warmBy(key) { if (tide.lvl < .5) return false; tide.warm.add(key); if (!tide.glowed && tide.warm.has('me') && tide.warm.size >= 2) glow(); return true; }
  function glow() {   // two real strangers gave the lamp light: the bay glows for everyone, then goes quiet. An echo can never cause this.
    tide.glowed = true; tide.glowAt = clock; for (const r of alive()) if (lampDist(r) < 45) r.faceLamp = clock + 8;   // those on the sand turn to look at the lamp for a few seconds, then go back to what they were doing
    addLamp(LAMP.x, LAMP.y + 2, -1, -1); for (const r of alive()) r.conn = clamp(r.conn + .04, 0, 1);
    say('THE BAY', 'two strangers gave the lamp light. the water glowed for everyone here, then went quiet.', true); tone(392, 3.4, .03); tone(588, 4, .025);
  }
  function ebbStart() {
    if (!tide.told) { tide.told = true; say('THE BAY', 'the water is drawing back. a lamp was left on the sand.', true); }
    if (tide.noGather) return;   // (tests that place residents by hand switch the walk-out off)
    alive().filter(r => r.housed && r !== talkTo && !(me.goal && me.goal.r === r)).sort((a, b) => lampDist(a) - lampDist(b)).slice(0, 4)   // never the one you are talking to or walking towards
    .forEach((r, i) => { r.tx = LAMP.x + (i - 1.5) * 15; r.ty = LAMP.y + 8 + (i % 2) * 5; r.wt = 25; });   // a few residents walk out onto the sand
  }
  function doEmote(id) {
    if (!me.entered || !(id >= 1 && id <= 6)) return; tide.emote = id; tide.emoteUntil = clock + 3; tide.ring = false; $('emo').hidden = true;
    const ec = !realPeers().length ? echoes.slice().sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y))[0] : null;   // alone, the nearest echo answers a beat late, and sometimes misses it, so it stays plainly an echo
    if (ec && tide.signs++ % 4 !== 3) { ec.replyAt = performance.now() + 1000 + (id * 211 % 900); ec.replyId = id === 2 ? 1 : id; }
    if (id === 2) { if (lampDist(me) < 26 && warmBy('me')) hint('THE LAMP IS WARMER. IT GLOWS WHEN TWO STRANGERS GIVE IT LIGHT', 6); }
  }
  function tideStep(dt) {
    if (!me.entered) return;
    if (tide.t0 == null) tide.t0 = clock + 2;   // the first low water starts two seconds after you walk in
    const p = clock - tide.t0, k = p < 0 ? -1 : Math.floor(p / EB.P), q = p < 0 ? 0 : p % EB.P;
    tide.lvl = p < 0 ? 0 : smooth(q < EB.DRAIN ? q / EB.DRAIN : q < EB.LOW ? 1 : q < EB.FILL ? 1 - (q - EB.LOW) / (EB.FILL - EB.LOW) : 0);
    if (STILL && p >= 0) tide.lvl = 1;   // reduced motion: the sandbar is simply there, at its full low-water size
    if (k >= 0 && k !== tide.k) { tide.k = k; tide.warm.clear(); tide.glowed = false; ebbStart(); tone(98, 4.5, .03); }   // one soft low swell as the water draws back (only if sound is on)
    if (k >= 0 && tide.fillK !== k && q >= EB.LOW) { tide.fillK = k; tone(82, 4.5, .025); }
    const now = performance.now();
    for (const e of echoes) {
      if (e.replyAt && now >= e.replyAt) { e.replyAt = 0; e.emote = e.replyId; e.emoteAt = now; }
      e.col = RESERVED + ((me.col - RESERVED + 3 + e.i * 3) % 12 + 12) % 12;
      const nx = lerp(e.cx, LAMP.x + (e.i - 1) * 18, tide.lvl) + e.ax * Math.sin(clock * e.sp + e.ph), ny = lerp(e.cy, LAMP.y + 12, tide.lvl) + e.ay * Math.sin(clock * e.sp * 1.3 + e.ph);
      e.mv = Math.hypot(nx - e.x, ny - e.y) / Math.max(dt, .001) > 1.2; if (e.mv) e.fx = nx < e.x ? -1 : 1; e.x = nx; e.y = ny;
      if (clock > e.nextWave && Math.hypot(me.x - e.x, me.y - e.y) < 30) { e.emote = 1; e.emoteAt = now; e.nextWave = clock + 14; }   // an echo waves when you come near
    }
    for (const q2 of link.peers.values()) {
      q2.tx = clamp(q2.tx, 6, W - 6); q2.ty = clamp(q2.ty, WATER + 6, H - 10); const k2 = Math.min(1, dt * 6); q2.mv = Math.hypot(q2.tx - q2.x, q2.ty - q2.y) > 1.2; if (q2.mv) q2.fx = q2.tx < q2.x ? -1 : 1; q2.x += (q2.tx - q2.x) * k2; q2.y += (q2.ty - q2.y) * k2;
      if (q2.fresh) { q2.fresh = false; if (now - (tide.lastRip || 0) > 3000) { tide.lastRip = now; q2.rip = true; } }   // one arrival ripple every few seconds at most
      if (q2.newEmote) { q2.newEmote = false; if (q2.emote === 2 && lampDist(q2) < 26) warmBy(q2.key); }   // a real stranger's light on the lamp counts; an echo's never does
    }
    if (!tide.hintShown && clock - me.enterAt > 8 && !me.moving && !tide.ring && !me.pending && $('hint').hidden && !tide.signSeen) { tide.hintShown = true; try { tide.signSeen = localStorage.getItem('heuristic.bay.signhint') === '1'; if (!tide.signSeen) localStorage.setItem('heuristic.bay.signhint', '1'); } catch {} if (!tide.signSeen) hint('CLICK YOURSELF TO SIGN: WAVE, LIGHT, HUM, SIT, POINT, GOODNIGHT', 7); }   // once ever, a quiet pointer to the signs
    for (let i = link.gone.length - 1; i >= 0; i--) if (now - link.gone[i].at > 2000) link.gone.splice(i, 1);
    link.send({ name: me.name, col: me.col, x: me.x, y: me.y, e: clock < tide.emoteUntil ? tide.emote : 0 }); link.sweep();
  }

  // ---- soft sound: WebAudio only, no files, very quiet, off until your first light, one mute that is remembered ----
  const snd = { on: false, muted: false, played: 0, ctx: null, bed: null };
  try { snd.muted = localStorage.getItem('heuristic.bay.mute') === '1'; } catch {}
  function tone(freq, dur = 1.2, vol = .035, type = 'sine') {
    snd.played++;
    if (!snd.ctx || snd.muted || STILL && false) return;
    try { const c = snd.ctx, o = c.createOscillator(), g2 = c.createGain(), t = c.currentTime; o.type = type; o.frequency.value = freq; g2.gain.setValueAtTime(0, t); g2.gain.linearRampToValueAtTime(vol, t + .05); g2.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g2); g2.connect(c.destination); o.start(t); o.stop(t + dur + .1); } catch {}
  }
  const voice = id => 220 * Math.pow(2, [0, 2, 4, 7, 9][id % 5] / 12) * (id % 3 ? 1 : 2);   // each resident has a recognisable note
  function soundStart() {   // browsers need a gesture; the first light is that gesture
    if (snd.on) return; snd.on = true;
    try { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; snd.ctx = new C(); if (snd.muted) return; waterBed(); } catch {}
  }
  function waterBed() { try { const c = snd.ctx, n = c.sampleRate * 2, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < n; i++) { l = l * .98 + (Math.random() * 2 - 1) * .02; d[i] = l; } const src = c.createBufferSource(), f = c.createBiquadFilter(), gg = c.createGain(); src.buffer = b; src.loop = true; f.type = 'lowpass'; f.frequency.value = 500; gg.gain.value = .5; src.connect(f); f.connect(gg); gg.connect(c.destination); src.start(); snd.bed = gg; } catch {} }
  function setMute(m) { snd.muted = m; try { localStorage.setItem('heuristic.bay.mute', m ? '1' : '0'); } catch {} if (snd.bed) snd.bed.gain.value = m ? 0 : .5; else if (!m && snd.ctx) waterBed(); const b = $('mute'); if (b) b.textContent = m ? 'SOUND OFF · M' : 'SOUND ON · M'; }

  // ---- you: a stranger with a body, a name and a house. Known only by what you do ----
  const me = { name: '', col: RESERVED, house: 'boat', x: 160, y: 150, tx: null, ty: null, shells: 5, lights: 0, verbs: ['light'], trust: {}, given: {}, letter: null, home: { x: 160, y: 160 }, cd: 0, entered: false, kept: 0 };
  const verbs = () => me.verbs, motes = [], blooms = [];   // sent light: a mote that floats from you to the one who will answer, timed to the real answer
  const KEYS = {};
  const say = (who, text, res) => { world.events.push({ t: clock, who, text, res }); const f = $('feed'), d = document.createElement('div'); if (res) d.className = 'res'; d.innerHTML = `<b></b> <span></span>`; d.firstChild.textContent = who; const wr = who === 'YOU' ? null : world.residents.find(r => r && r.alive && r.name === who) || world.residents.find(r => r && r.name === who); d.firstChild.style.color = wr ? RESCOL[wr.col] : who === 'YOU' ? RESCOL[me.col] : ''; d.lastChild.textContent = text; f.appendChild(d); while (f.children.length > 5) f.firstChild.remove(); setTimeout(() => d.remove(), 14000); };
  const note = text => { world.events.push({ t: clock, who: '', text, quiet: true }); };
  const unlock = (v, why) => { if (me.verbs.includes(v)) return; me.verbs.push(v); hint(why, 9); refreshCtl(); save(); };
  let hintT = 0; const hint = (t, s = 6) => { const h = $('hint'); if (!t) { h.hidden = true; return; } h.textContent = t; h.hidden = false; hintT = clock + s; };

  // ---- light: the only thing that can be made, and only by keeping a promise ----
  // the answer comes a beat late, and the tide sets the beat: quicker when the water is full (about 1.2 to 2.4 seconds), slower at low water when the bay holds its breath (about 2.2 to 3.8).
  // It is always between 1 and 4 seconds, whatever the tide, so a first light is never left waiting.
  const answerDelay = u => clamp(1.2 + tide.lvl * 1 + clamp(u, 0, 1) * (1.2 + tide.lvl * .4), 1, 4);
  const addLamp = (x, y, by, to, col) => { world.lamps.push({ x, y, born: clock, by, to, col: col != null ? col : R(by) ? R(by).col : -1 }); if (world.lamps.length > 400) world.lamps.shift(); world.kept++; };
  const near = (x, y, r, list) => { let b = null, bd = r; for (const o of list) { const d = Math.hypot(o.x - x, o.y - y); if (d < bd) { bd = d; b = o; } } return b; };
  const BASKET = { x: 296, y: 164 };
  const alive = () => world.residents.filter(r => r.alive);
  const LINES_HI = ['i saw that. i will keep it.', 'a lamp for a lamp. there.', 'you again, stranger? good.', 'it is late and you are kind.', 'that is the first light today. thank you.'];
  const LINES_REPAIR = ['that ring has been dark a long time. thank you.', 'you did not have to. the water is lighter.'];
  function giveLight() {
    if (!me.entered || me.cd > clock) return;
    const ring = near(me.x, me.y, 22, world.rings.filter(r => !r.fixed));
    const res = near(me.x, me.y, 46, alive());
    if (me.lights === 0 && res) me.sawHalo = true;
    const kn = !ring && me.lights > 0 && world.knots.find(k => !k.lit && !k.loose && Math.hypot(me.x - k.x, me.y - k.y) < 22);
    if (kn) {   // light given inside a knot lights its lamp early: it costs your one light, it makes no new light
      soundStart(); tone(494, 1.2); me.cd = clock + 5; kn.lit = true; kn.until = Math.min(kn.until, clock + 6); addLamp(kn.x, kn.y, kn.ids[0], kn.ids[1], me.col); farAnswer(kn.x, kn.y, 2);
      let gained = 0;   // a resident warms to early light once a night, however many knots they are in, so it cannot be farmed
      for (const id of kn.ids) { const m = R(id); m.flick = 1; if (m.kLit !== night) { m.kLit = night; gained++; m.conn = clamp(m.conn + .08, 0, 1); me.trust[id] = (me.trust[id] || 0) + 1; } }
      if (gained) me.lights++;
      world.queue.push({ at: clock + 1.5 + live() * 1.5, who: R(kn.ids[kn.ids.length - 1]).name, text: 'you lit it before we parted. we will remember it was you.' });
      unlock('talk', 'THEY ANSWERED. NOW WALK UP AND PRESS E TO TALK'); save(); return;
    }
    if (tide.lvl > .5 && (lampDist(me) < 9 || !ring && !res && lampDist(me) < 26)) { soundStart(); tone(523, 1.2); me.cd = clock + 5; warmBy('me'); hint('THE LAMP IS WARMER. IT GLOWS WHEN TWO STRANGERS GIVE IT LIGHT', 6); return; }   // light given to the lamp on the sand
    if (!ring && !res) { hint('MOVE NEAR SOMEONE, THEN GIVE LIGHT', 4); return; }
    soundStart(); tone(440, 1.4); me.cd = clock + 5; me.firstLight = me.lights === 0; me.lights++; me.mote0 = { x: me.x, y: me.y - 4, t: clock };
    if (ring) { ring.fixed = true; world.repaired++; const a = R(ring.a), b = R(ring.b); if (a.alive) a.conn = clamp(a.conn + .2, 0, 1); if (b.alive) b.conn = clamp(b.conn + .2, 0, 1); if (ring.a + ring.b === 1 && !me.mended) me.mendAt = clock + 8; ring.answer = clock + 1.5 + live() * 2; ring.by = a.alive ? a : b; me.trust[ring.by.id] = (me.trust[ring.by.id] || 0) + 2; me.pending = { r: ring.by, at: ring.answer, ring }; }
    else { res.flick = 1; me.trust[res.id] = (me.trust[res.id] || 0) + 1; me.pending = { r: res, at: clock + answerDelay(live()) }; }   // the flicker is now; the answer comes a beat late (under four seconds)
    const p = me.pending; motes.push({ x0: me.x, y0: me.y - 4, p, t0: clock });
    save();
  }
  // ---- THE NAME ON THE WATER (round 18): a first-time stranger is noticed. The resident with the least connection (never the quarrelling pair, never one in a knot or a talk)
  // walks over, stops a few steps away and lights a small lamp at the visitor's feet, in the visitor's colour. It is the resident's own lamp: it adds no shell and no count for you, and it is
  // never a rank or a recognition (the resident knows only a colour). Then they drift back to their day. No words, no new key.
  const GREET = { after: 4, give: 16, near: 18, stay: 4.5 };
  function greeterPick() {
    const busy = new Set(world.knots.flatMap(k => k.ids));
    return alive().filter(r => r.id > 1 && r.housed && !busy.has(r.id) && r !== talkTo && (r.wt || 0) < 200 && !(me.goal && me.goal.r === r)).sort((a, b) => a.conn - b.conn || a.id - b.id)[0] || null;
  }
  function greeter() {
    if (me.stay) {   // pass 1: after the lamp the greeter stays beside the lamp for a few quiet seconds, breathing with it, then drifts back to its day
      const q = me.stay, g = R(q.id);
      if (!g || !g.alive || clock >= q.until) { me.stay = null; if (g) g.wt = 1; }
      else { g.tx = g.x; g.ty = g.y; g.wt = 3; if (clock >= q.pulse) { q.pulse = clock + 1.3; g.flick = Math.max(g.flick, .55); } }
    }
    if (!me.entered || me.greeted) return;
    if (!me.greet) {
      if (!me.firstVisit || clock < me.enterAt + GREET.after) return;   // pass 2: an early SPACE does not cancel the welcome; only a visitor who arrived with lights already given is never greeted
      const r = greeterPick(); if (!r) return;
      me.greet = { id: r.id, rest: { x: me.x, y: me.y }, d0: Math.hypot(r.x - me.x, r.y - me.y), until: clock + GREET.give, side: me.x > W / 2 ? -1 : 1 }; return;
    }
    const g = me.greet, r = R(g.id);
    if (!r || !r.alive) { me.greet = null; return; }
    const mv = g.prev ? Math.hypot(me.x - g.prev.x, me.y - g.prev.y) > .05 : false; g.still = mv ? 0 : (g.still || 0) + Math.max(0, clock - (g.t || clock)); g.prev = { x: me.x, y: me.y }; g.t = clock;
    if (g.still >= .8) g.rest = { x: me.x, y: me.y };   // pass 4: where the visitor last stood still for a moment
    const spot = Math.hypot(me.x - g.rest.x, me.y - g.rest.y) < 30 ? me : g.rest;   // a visitor who walks off is not chased: the lamp is set down where they last stood, and burns there
    r.tx = clamp(spot.x + g.side * 14, 8, W - 8); r.ty = clamp(spot.y - 2, WATER + 6, H - 14); r.wt = 4;   // walk to a few steps from there
    if (Math.hypot(r.x - r.tx, r.y - r.ty) < GREET.near || clock >= g.until) {
      me.greeted = true; me.greet = null; r.flick = 1; r.conn = clamp(r.conn + .1, 0, 1); r.wt = 8; me.stay = { id: r.id, until: clock + GREET.stay, pulse: clock + 1.3 };
      addLamp(spot.x, spot.y + 4, r.id, -1, me.col); world.lamps[world.lamps.length - 1].home = clock + 20; blooms.push({ x: spot.x, y: spot.y + 2, t0: clock }); tone(voice(r.id) * 1.5, 1.8, .04);
      say('THE BAY', `${r.name} lit a lamp where you stand. it wears your colour.`, true);
    }
  }
  function answerLight(p) {
    const r = p.r; if (!r.alive) return;
    const fix = p.ring;
    if (me.firstLight) { me.firstLight = false; blooms.push({ x: me.x, y: me.y - 2, t0: clock }); }   // the very first answer: three rings of light spread over the water
    // the light you gave wears your colour
    tone(voice(r.id) * 1.5, 1.8, .04); addLamp(me.x + (live() * 12 - 6), me.y - 2 - live() * 6, r.id, -1, me.col); farAnswer(me.x, me.y - 2); r.flick = 1; r.conn = clamp(r.conn + .2, 0, 1); me.kept++;
    say(r.name, fix ? pick(live, LINES_REPAIR) : pick(live, LINES_HI), true);
    if (r.shells > 3 && me.lights % 3 === 0) { r.shells--; me.shells++; say(r.name, 'a shell for you. it is only play, but it is warm.', true); }
    unlock('talk', 'SOMEONE ANSWERED. NOW WALK UP AND PRESS E TO TALK');
  }

  // ---- talk: preset questions, answered late by scripted lives ----
  let talkTo = null, talkReply = null;
  function talkOpen(r) { if (!me.verbs.includes('talk') || !r || !r.alive) return; talkTo = r; me.pending2 = null; renderTalk(); }
  function mood(r) { const t = me.trust[r.id] || 0; return t >= 4 ? 'friend' : t >= 1 ? 'warm' : 'wary'; }
  function reply(r, q) {
    const m = mood(r), o = r.grudge != null ? R(r.grudge) : null, debt = Object.keys(r.owes).map(Number).filter(k => r.owes[k] > 0 && R(k).alive)[0];
    if (q === 'hello' && me.given[r.id]) return `${r.name}: ${me.given[r.id] > 1 ? 'you have given me shells' : 'you gave me a shell'}, stranger. it is still warm. only play, but warm.`;
    if (q === 'hello') return m === 'wary' ? `${r.name}: you are new here. ${r.habit}, that is me. watch the water.` : `${r.name}: stranger! you gave light, so i know you a little. about me: ${r.habit}.`;
    if (q === 'how') return r.conn < .3 ? `${r.name}: quiet. nobody has written in days. i can feel the dark coming in.` : `${r.name}: ${r.shells} shells and ${r.writes.length} letters to answer. i am all right.`;
    if (q === 'grudge' && me.mended && r.id < 2) return `${r.name}: ${R(1 - r.id).name} and i are speaking again. a ring you mended did that.`;
    if (q === 'grudge') return r.id === 1 && me.sawQuarrel && o && o.alive ? `${r.name}: ${o.name} says i have his shells. i have them. i will pay when it stops being said out loud.` : o && o.alive ? (m === 'wary' ? `${r.name}: that is between ${o.name} and me.` : `${r.name}: ${o.name} sank a promise to me once. i have not forgotten, and i have not stopped writing.`) : `${r.name}: nobody, now. it is strange to miss a quarrel.`;
    if (q === 'owe') return debt != null ? `${r.name}: i owe ${R(debt).name} ${r.owes[debt]} shells. i will pay. a debt is a promise too.` : `${r.name}: i owe nothing. ask me again when it rains.`;
    return `${r.name}: ...`;
  }
  function renderTalk() {
    const c = $('talk'), r = talkTo; if (!r) { c.hidden = true; return; }
    const debts = Object.keys(r.owes).filter(k => r.owes[k] > 0).map(k => `${R(k).name.toUpperCase()} ${r.owes[k]} shell${r.owes[k] > 1 ? 's' : ''}${r.since && r.since[k] ? ' since night ' + r.since[k] : ''}`).join(', and ') || 'nothing';
    c.hidden = false;
    c.innerHTML = `<h4></h4><p class="dim"></p><p></p><p class="dim"></p><div id="qs"></div>`;
    c.querySelector('h4').textContent = r.name + ' · AI RESIDENT'; c.querySelector('h4').style.color = resHex(r); const sw = mkCanvas(11, 15); sw.className = 'sw'; sw.title = r.name + ' wears this colour'; sw.getContext('2d').drawImage(bodyImg(resHex(r), 0, 1, false), 0, 0); c.querySelector('h4').prepend(sw);   // the face beside the name
    const ps = c.querySelectorAll('p');
    ps[0].textContent = `lives in ${HOUSES[r.hk]} · connection ${Math.round(r.conn * 100)}%`;
    ps[1].textContent = talkReply ? talkReply.text : `"${r.habit}"`;
    ps[2].textContent = `${r.shells} play shells · owes ${debts}`;
    const q = c.querySelector('#qs'), add = (label, fn) => { const b = document.createElement('button'); b.textContent = label; b.onclick = fn; q.appendChild(b); };
    const ask = key => () => { talkReply = { text: '...' }; renderTalk(); const at = clock + 1.2 + live() * 2.4; me.pending2 = { r, key, at }; };
    add('GIVE LIGHT', () => giveLight()); add('SAY HELLO', ask('hello')); add('HOW ARE YOU?', ask('how'));
    if (r.grudge != null) add('ANY QUARRELS?', ask('grudge'));
    add('WHAT DO YOU OWE?', ask('owe'));
    if (me.verbs.includes('gift')) add(`GIFT A SHELL (YOU HAVE ${me.shells})`, () => gift(r));
    if ((me.trust[r.id] || 0) >= 3 && !me.moored) add('MOOR BESIDE ' + r.name.toUpperCase() + ' (OR NOT)', () => { me.moored = r.id; me.home = { x: r.home.x + 9, y: r.home.y + 6 }; say(r.name, 'you are on my water now. say no whenever you like.', true); renderTalk(); save(); });
    add('CLOSE', () => { talkTo = null; renderTalk(); });
  }
  function takeShell() {   // the bay lends one play shell from the pot; never a charge, never more than the pot can spare
    if (me.takeAt > clock) { hint('THE BASKET LENDS ONE, THEN WAITS A MOMENT', 3); return; }
    if (world.pot <= 8) { hint('THE BASKET IS LOW. IT KEEPS THE REST FOR NEWCOMERS', 4); return; }
    world.pot--; me.shells++; me.takeAt = clock + 10; hint('THE BAY LENDS YOU ONE PLAY SHELL. PLAY ONLY', 4); renderYou(); save();
  }
  function gift(r) {
    if (me.shells < 1 || !r.alive) { hint('NO SHELLS LEFT TO GIVE', 3); return; }
    me.shells--; r.shells++; me.given[r.id] = (me.given[r.id] || 0) + 1; r.conn = clamp(r.conn + .12, 0, 1); me.trust[r.id] = (me.trust[r.id] || 0) + 1; r.flick = 1;
    say('YOU', `gave ${r.name} a play shell`, false); renderTalk(); renderYou(); save();
  }

  // ---- the residents' lives ----
  function otherOf(r) { const c = r.writes.length && live() < .8 ? r.writes[Math.floor(live() * r.writes.length)] : Math.floor(live() * 40); const o = R(c); return o && o.alive && o.id !== r.id ? o : null; }
  const loud = (who, text) => { if (live() < .55) say(who, text, true); else note(`${who}: ${text}`); };
  function lifeTick(r) {
    const o = otherOf(r); if (!o) return;
    const roll = live();
    if (roll < .42) { o.conn = clamp(o.conn + .1, 0, 1); r.conn = clamp(r.conn + .04, 0, 1); note(`${r.name} wrote to ${o.name}`); }
    else if (roll < .72) {   // a promise, kept or broken
      if (live() < r.rel) { addLamp(r.x, r.y - 2, r.id, o.id); farGlow(r.x); o.conn = clamp(o.conn + .14, 0, 1); loud(r.name, `kept a promise to ${o.name}. a lamp on the water`); }
      else { world.rings.push({ x: r.x, y: r.y + 3, a: r.id, b: o.id, t: clock }); world.broke++; dimFar(); o.conn = clamp(o.conn - .08, 0, 1); if (o.grudge == null) o.grudge = r.id; loud(r.name, `broke a promise to ${o.name}. a dark ring sinks`); }
    } else if (roll < .86) {   // a loan, a story
      const amt = 1 + Math.floor(live() * 2);
      if (r.shells >= amt) { r.shells -= amt; o.shells += amt; o.owes[r.id] = (o.owes[r.id] || 0) + amt; (o.since = o.since || {})[r.id] = o.since[r.id] || night; loud(r.name, `lent ${o.name} ${amt} shell${amt > 1 ? 's' : ''}`); }
    } else {   // repay what is owed, in full or in part, never a rush
      const k = Object.keys(r.owes).map(Number).find(x => r.owes[x] > 0 && R(x).alive);
      if (k != null) { const pay = Math.min(r.owes[k], r.shells); if (pay > 0) { r.shells -= pay; R(k).shells += pay; r.owes[k] -= pay; R(k).conn = clamp(R(k).conn + .1, 0, 1); loud(r.name, `repaid ${R(k).name} ${pay} shell${pay > 1 ? 's' : ''}`); } }
    }
  }
  function fade(r) {   // loneliness is the danger: nobody wrote, nobody kept a promise, nobody came. The shells go to the bay and every debt is forgiven.
    tone(180, 2.5, .03, 'triangle'); world.mourned.push({ name: r.name, col: r.col, night, lamps: world.lamps.filter(l => l.by === r.id).length });
    const mates = alive().filter(o => o.id !== r.id).sort((a, b) => Math.hypot(a.x - r.x, a.y - r.y) - Math.hypot(b.x - r.x, b.y - r.y)).slice(0, 2), kind = me.trust[r.id] > 0 || me.given[r.id] > 0;
    mates.forEach((o, i) => { o.tx = r.home.x + (i ? 10 : -10); o.ty = r.home.y + 6; o.wt = 20; world.queue.push({ at: clock + 3 + i * 3, who: o.name, text: i === 0 ? `${r.name} kept ${world.lamps.filter(l => l.by === r.id).length} lamps. i will keep them burning.` : (kind ? `you were kind to ${r.name}. that mattered, whatever came after.` : `${r.name} was here. the water remembers.`) }); });
    const forgiven = alive().reduce((n, o) => n + (o.owes[r.id] || 0), 0); r.alive = false; r.fadeAt = clock; world.faded++; world.pot += r.shells; r.shells = 0; r.owes = {};
    for (const o of alive()) for (const k of Object.keys(o.owes)) if (+k === r.id) delete o.owes[k];
    say('THE BAY', `${r.name} faded. nobody wrote. ${forgiven ? forgiven + ' shells owed to them are forgiven. ' : ''}their lamps stay`, true);
    r.replaceAt = clock + 25;
  }
  function spareName() { const cyc = Math.floor(spareAt / SPARE.length); return SPARE[spareAt++ % SPARE.length] + (cyc ? ' ' + (['', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'][cyc] || cyc + 1) : ''); }   // a spare name is never worn twice: later newcomers are Kit II, Kit III and so on
  function arrive(r) {   // a new tenant takes the house; for a few seconds it has none, and the world shows it
    const n = spareName();
    const k = makeResident(r.id, n); Object.assign(k, { x: r.home.x, y: r.home.y + 24, housed: false, home: r.home, writes: [Math.floor(live() * 36)], conn: .5, shells: Math.min(4, world.pot) }); k.born = clock; world.pot -= k.shells;
    delete me.trust[r.id]; delete me.given[r.id];   // a newcomer owes you nothing and remembers nothing of you
    for (const o of world.residents) delete o.owes[r.id];   // a newcomer inherits no loans from whoever had this id
    world.residents[r.id] = k; k.houseAt = clock + 14; say('THE BAY', `${k.name} has arrived and has no house yet`, true);
  }
  function step(dt) {
    clock += dt; me.cd = Math.max(me.cd, 0);
    // you move
    if (me.entered) {
      let dx = (KEYS.ArrowRight || KEYS.KeyD ? 1 : 0) - (KEYS.ArrowLeft || KEYS.KeyA ? 1 : 0), dy = (KEYS.ArrowDown || KEYS.KeyS ? 1 : 0) - (KEYS.ArrowUp || KEYS.KeyW ? 1 : 0);
      if (dx || dy) { me.tx = null; me.goal = null; }
      else if (me.goal) { const g = me.goal.r; if (!g.alive) me.goal = null; else { const ex = g.x - 11 * Math.sign(g.x - me.x || 1) - me.x, ey = g.y - me.y, d = Math.hypot(ex, ey); if (d < 4) { me.goal = null; me.tx = null; if (me.verbs.includes('talk')) talkOpen(g); else giveLight(); } else { dx = ex / d; dy = ey / d; } } }
      else if (me.tx != null) { const ex = me.tx - me.x, ey = me.ty - me.y, d = Math.hypot(ex, ey); if (d < 2) me.tx = null; else { dx = ex / d; dy = ey / d; } }
      const mv = dx || dy ? 1 : 0; me.sp = (me.sp || 0) + (mv * 46 - (me.sp || 0)) * Math.min(1, dt * 9);   // ease in and out
      const n = Math.hypot(dx, dy) || 1; if (mv) { me.hx = dx / n; me.hy = dy / n; }
      me.x = clamp(me.x + (me.hx || 0) * me.sp * dt, 6, W - 6); me.y = clamp(me.y + (me.hy || 0) * me.sp * dt, WATER + 6, H - 10); me.moving = me.sp > 6;
    }
    for (let i = blooms.length - 1; i >= 0; i--) if (clock - blooms[i].t0 > 3) blooms.splice(i, 1);
    for (let i = motes.length - 1; i >= 0; i--) if (clock >= motes[i].p.at) motes.splice(i, 1);
    for (let i = farAns.length - 1; i >= 0; i--) if (clock - farAns[i].t0 > FAR_LIFE) farAns.splice(i, 1);
    for (let i = glows.length - 1; i >= 0; i--) if (clock - glows[i].t0 >= GLOW_LIFE) glows.splice(i, 1);
    if (me.pending && clock >= me.pending.at) { const p = me.pending; me.pending = null; answerLight(p); }
    if (me.pending2 && clock >= me.pending2.at) { const p = me.pending2; me.pending2 = null; talkReply = { text: reply(p.r, p.key) }; me.trust[p.r.id] = (me.trust[p.r.id] || 0) + .5; p.r.conn = clamp(p.r.conn + .06, 0, 1); if (talkTo === p.r) renderTalk(); unlock('gift', 'THEY ANSWERED. PRESS G TO GIVE A SHELL, OR USE THE BUTTON'); }
    for (const r of world.residents) {
      if (!r.alive) { if (r.replaceAt && clock >= r.replaceAt) { r.replaceAt = 0; arrive(r); } continue; }
      r.flick = Math.max(0, r.flick - dt * 1.4);
      if (!r.housed && clock >= r.houseAt) { r.housed = true; say(r.name, `moved into ${HOUSES[r.hk]}`, true); }
      r.next -= dt;
      if (r.next <= 0) { r.next = 25 + live() * 35; lifeTick(r); }
      r.wt -= dt; if (r.wt <= 0) { r.wt = 6 + live() * 10; const a = r.home, m = r.housed ? 26 : 70; r.tx = clamp(a.x + live() * m * 2 - m, 8, W - 8); r.ty = clamp(a.y + live() * 18 - 9, WATER + 6, H - 14); }
      const ex = r.tx - r.x, ey = r.ty - r.y, d = Math.hypot(ex, ey); r.v = (r.v || 0) + ((d > 1 ? 7 : 0) - (r.v || 0)) * Math.min(1, dt * 5);   // residents ease into a walk and out of it, about a fifth of a second
      if (d > 1) { const sp = Math.max(1.5, r.v) * dt; r.x += ex / d * Math.min(sp, d); r.y += ey / d * Math.min(sp, d); }
      r.conn -= (r.writes.length < 2 ? .0028 : .0014) * dt;   // nobody can print connection either
      if (r.conn <= 0) fade(r);
    }
    for (let i = 0; i < world.residents.length; i++) { const a = world.residents[i]; if (!a.alive) continue;   // nobody stands on anybody: a gentle push apart, only when closer than 6
      for (let j = i + 1; j < world.residents.length; j++) { const b = world.residents[j]; if (!b.alive) continue; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d < 6) { const k = (6 - d) * Math.min(1, dt * 3) * .5, ux = d > .01 ? dx / d : 1, uy = d > .01 ? dy / d : 0; a.x -= ux * k; a.y -= uy * k * .6; b.x += ux * k; b.y += uy * k * .6; } } }
    if (me.letter && Math.hypot(me.x - me.letter.x, me.y - me.letter.y) < 9) {   // a letter from someone who remembers what you did
      const r = R(me.letter.from), t = me.trust[r.id] || 0, g = me.given[r.id] || 0; me.letter = null;
      const lines = g ? [`you gave me a shell once. it is still warm.`, `a shell from a stranger. i have not spent it.`] : t >= 4 ? [`you came back to me, again and again. i kept every lamp.`, `i wrote your deeds on the water. it is a long line.`] : [`you gave me light, and i kept one lamp for you.`, `you were kind once. i remember it, only that.`];
      say(r.name, lines[(r.id + t) % lines.length], true); r.conn = clamp(r.conn + .1, 0, 1);
    }
    if (me.mendAt && clock >= me.mendAt) {   // the grudge between Wick and Marl, mended because you repaired its ring
      me.mendAt = 0; me.mended = true; const w = R(0), m = R(1);
      if (w.alive && m.alive) { const pay = Math.min(w.owes[1] || 0, w.shells); if (pay > 0) { w.shells -= pay; m.shells += pay; w.owes[1] -= pay; } w.tx = m.x - 10; w.ty = m.y; w.wt = 18; w.conn = clamp(w.conn + .3, 0, 1); m.conn = clamp(m.conn + .3, 0, 1);
        addLamp((w.x + m.x) / 2, (w.y + m.y) / 2, 0, 1); say(w.name, `marl. ${pay ? 'here are ' + pay + ' shell' + (pay > 1 ? 's' : '') + '. ' : ''}i should have said so out loud.`, true); say(m.name, 'we are speaking again. thank you, stranger.', true); save(); }
    }
    if (me.moored != null && me.mooredAt == null) me.mooredAt = clock + 5;   // a neighbour who speaks once per visit, never an obligation
    if (me.mooredAt && clock >= me.mooredAt) { me.mooredAt = 0; const n = R(me.moored); if (n && n.alive) say(n.name, ['your lamp is next to mine. the water looks fuller.', 'i left a lantern on your side.', 'quiet night. i like having you near.', 'the tide brought me a thought of you.', 'nothing to report. only that you are here.'][(night + n.id) % 5], true); }
    for (const w of me.welcome || []) if (!w.done && clock >= w.at) {   // coming back: a few of the quiet ones say what they noticed, from counts on this device
      w.done = true; const r = R(w.id), g = Object.values(me.given).reduce((a, b) => a + b, 0); if (!r.alive) continue;
      const line = w.id === 4 ? (me.mended ? 'the ring is gone from marl\'s door. i noticed.' : 'welcome back. the water kept a light of yours.') : w.id === 2 ? (g ? 'someone gave shells in this bay. i counted them. i think it was you.' : 'i count the tide at dawn. it has not forgotten you.') : `i count your lights: ${me.lights}. it is a good number, i think.`;
      say(r.name, line, true);
    }
    greeter();   // THE NAME ON THE WATER (round 18): the loneliest resident walks over and lights a lamp where a first-time visitor stands
    if (me.beatAt && clock >= me.beatAt) {   // the first night: a grudge you can see before you press anything
      me.beatAt = 0; me.sawQuarrel = true; const w = R(0), m = R(1);
      if (w.alive && m.alive) { w.tx = m.x - 16; w.ty = m.y; w.wt = 14; w.next += 20; say(w.name, 'marl has my three shells. i am not asking twice.', true); me.quarrelUntil = clock + 25; save(); }
    }
    for (let i = world.queue.length - 1; i >= 0; i--) if (clock >= world.queue[i].at) { const q = world.queue.splice(i, 1)[0]; say(q.who, q.text, true); }
    if (me.entered) {   // the one nearest resident who knows you leans a few pixels towards you, then eases back
      const k = near(me.x, me.y, 60, alive().filter(r => (me.trust[r.id] || 0) > 0));
      for (const r of world.residents) { const kn = knotOf(r), want = kn && !kn.loose ? clamp((kn.x - r.x) * .5, -4, 4) : r === k ? clamp((me.x - r.x) * .25, -6, 6) : 0; r.lx = (r.lx || 0) + (want - (r.lx || 0)) * Math.min(1, dt * 1.6); }
    }
    if (clock >= (me.circAt || 0)) { me.circAt = clock + 2; circ(); }
    if (me.entered && !me.doorKnot && me.lights === 0 && clock - me.enterAt > 4) { me.doorKnot = true; if (makeKnot(true)) hint('THEY ARE TALKING. STAND CLOSE AND GIVE LIGHT', 9); }   // the first minute: a first visitor sees a knot by the door, an ordinary one
    if (clock >= knotAt) { knotAt = clock + (world.knots.length === 0 ? 6 + live() * 4 : world.knots.length === 1 ? 14 + live() * 10 : 28 + live() * 8); makeKnot();   // the bay always shows one or two knots, never none and never a crowd
    }
    if (me.entered) for (const k of world.knots) if (!k.waved && Math.hypot(me.x - k.x, me.y - k.y) < 44) { k.waved = true; k.waveUntil = clock + 3; say(R(k.ids[0]).name, 'there is room in the ring, stranger.', true); }   // a visitor walking near is made room for
    for (let i = world.knots.length - 1; i >= 0; i--) {
      const k = world.knots[i];
      if (clock >= k.until && !k.loose) {   // the knot loosens: the ring widens and fades, one member waves, each walks off a different way, and the lamp is left
        k.loose = clock; k.waveUntil = clock + 2.5; if (!k.lit) { addLamp(k.x, k.y, k.ids[0], k.ids[1]); k.lit = true; } world.met++; world.lant.push({ x: n2(k.x), y: n2(k.y) - lantUp(), ids: k.ids.slice(), slot: null, at: clock, line: k.line });   // 'at' is when the pair parted until dawn carries it, then when it was carried
        k.ids.forEach((id, n) => { const m = R(id), an = n / k.ids.length * 6.283 + 1.3; if (m.alive) { m.conn = clamp(m.conn + .06, 0, 1); if (!STILL) { m.tx = clamp(k.x + Math.cos(an) * 34, 20, W - 20); m.ty = clamp(k.y + Math.sin(an) * 14, WATER + 14, H - 24); m.wt = 3; } } });
        note(`${k.ids.map(id => R(id).name).join(', ')} met on the water and left a lamp`); knotOutcome(k);
      }
      if (k.loose && clock >= k.loose + 2.5) world.knots.splice(i, 1);
    }
    tideStep(dt);
    if (clock >= mornAt) morning();
    if (hintT && clock > hintT) { hintT = 0; $('hint').hidden = true; }
    document.body.classList.toggle('told', me.lights > 0 || !!me.letter);   // once you have given light the how-to card rests; the ? button (a tap, no key) shows it and the morning record again
  }
  const knotOf = r => world.knots.find(k => k.ids.includes(r.id));
  const doing = r => { const k = knotOf(r); return k ? k.doing : r.conn < .3 ? 'fading, hoping for a letter' : r.habit; };
  function knotTopic(ids) {   // what a knot is about comes from state the bay really holds: a debt, a grudge, or who writes to whom
    const N = i => R(i).name.toLowerCase();
    for (const a of ids) for (const b of ids) if (a !== b && (R(a).owes[b] || 0) > 0) return { kind: 'debt', a, b, doing: 'settling a debt', line: `${N(b)} is owed ${R(a).owes[b]} shell${R(a).owes[b] > 1 ? 's' : ''} by ${N(a)}. they are talking it over.`, gl: [5, 3, 5, 1] };
    for (const a of ids) if (R(a).grudge != null && ids.includes(R(a).grudge)) return { kind: 'grudge', a, b: R(a).grudge, doing: 'mending a quarrel', line: `${N(a)} and ${N(R(a).grudge)} are speaking, carefully.`, gl: [3, 1, 3, 4] };
    return { kind: 'letters', a: ids[0], b: ids[1], doing: 'writing to each other, in person', line: `${ids.map(N).slice(0, 3).join(', ')} write to each other. tonight they met.`, gl: [1, 3, 4, 1] };
  }
  function knotOutcome(k) {   // one plain line for how it ended, from state the bay really holds; a debt is paid by the same arithmetic as every other repayment, and nobody fades over it
    const a = R(k.ka), b = R(k.kb); if (!a || !b || !a.alive || !b.alive) return;
    if (k.kind === 'debt') {
      const owed = a.owes[b.id] || 0; if (owed <= 0 || (a.id === 0 && b.id === 1 && !me.mended)) return;   // the first night's quarrel waits for a visitor's light
      const pay = Math.min(owed, a.shells);
      if (pay > 0) { a.shells -= pay; b.shells += pay; a.owes[b.id] = owed - pay; a.conn = clamp(a.conn + .05, 0, 1); b.conn = clamp(b.conn + .05, 0, 1); say(a.name, `${b.name.toLowerCase()}, here are ${pay} shell${pay > 1 ? 's' : ''}.${a.owes[b.id] > 0 ? ' the rest is still owed.' : ' we are square.'}`, true); }
      else say(b.name, `${a.name.toLowerCase()} has nothing to give tonight. ${b.name.toLowerCase()} said wait.`, true);
    } else if (k.kind === 'grudge') { a.conn = clamp(a.conn + .04, 0, 1); b.conn = clamp(b.conn + .04, 0, 1); say(a.name, `${b.name.toLowerCase()} and i left on better terms. the grudge is still there, but lighter.`, true); }
    else say(a.name, `i will write to ${b.name.toLowerCase()} tomorrow. it is easier after meeting.`, true);
  }
  function makeKnot(door) {   // door: a first visit gets one ordinary knot close to the house they arrive at   // two to four who write to each other meet on the water, then leave a lamp
    if (world.noKnots || world.knots.length >= (door ? 4 : 3)) return;   // noKnots is a test switch: pixel checks need a still bay
    const busy = new Set(world.knots.flatMap(k => k.ids)), pool = alive().filter(r => r.housed && r.writes.length && !busy.has(r.id) && (r.wt || 0) < 200);   // a resident held in place (wt 999, by a scene or a test) is never pulled into a knot
    const near = door || me.entered && live() < .6, order = near ? pool.sort((p, q) => Math.hypot(p.x - me.x, p.y - me.y) - Math.hypot(q.x - me.x, q.y - me.y)) : [pick(live, pool)];   // most knots form where a visitor can see them
    let a = null, ids = [];
    for (const c of order.slice(0, door ? 12 : 1)) {   // a door knot tries the nearest resident who has someone free to meet, so a first visitor always sees one
      if (!c) break; const got = [c.id]; for (const w of c.writes) { const m = R(w); if (got.length < 2 + Math.floor(live() * 3) && m.alive && m.housed && !busy.has(w) && !got.includes(w) && (m.wt || 0) < 200) got.push(w); }
      if (got.length >= 2) { a = c; ids = got; break; }
    }
    if (!a) return;
    let x = door ? clamp(me.home.x + 34, 28, W - 28) : clamp(a.x + live() * 40 - 20, 28, W - 28), y = door ? clamp(me.home.y - 6, WATER + 14, H - 24) : clamp(a.y, WATER + 14, H - 24), tp = knotTopic(ids), sp = tide.t0 == null ? -1 : (clock - tide.t0) % EB.P, sand = !door && !STILL && tide.lvl > .9 && sp >= EB.DRAIN + 2 && sp < EB.LOW - 24 && !world.knots.some(q => q.sand) && live() < .6;   // at low water one knot at a time may gather by the lamp on the sand, and it ends well before the water fills
    if (sand) { x = clamp(LAMP.x + (live() * 2 - 1) * 34, 28, W - 28); y = clamp(LAMP.y + 8 + live() * 6, WATER + 14, H - 24); }
    const k = { sand, ids, x, y, until: clock + (sand ? Math.min(28, EB.LOW - 6 - sp) : 28), t0: clock, doing: tp.doing, line: tp.line, kind: tp.kind, ka: tp.a, kb: tp.b, gl: tp.gl, lit: false, waved: false, waveUntil: 0 };
    ids.forEach((id, i) => { const m = R(id), an = i / ids.length * 6.283 + .5; m.tx = x + Math.cos(an) * 12; m.ty = y + Math.sin(an) * 6; m.wt = 30; });
    world.knots.push(k); say(R(ids[0]).name, tp.line, true); return k;
  }
  // WAKE LANTERNS (round 16). While a knot talks, one paper lantern floats over its centre; when the knot parts it stays above the lamp they leave. At dawn every lantern that stayed lit is carried
  // to the far shore and left there as a small still glow, so the far shore slowly fills with the meetings the bay kept. Nothing about a visitor is in it: it comes only from residents' own meetings.
  const LANT_UP = 22, lantUp = () => phoneW() ? 34 : LANT_UP, lantZ = () => phoneW() ? 2 : 1, LANT_SLOTS = 48, CARRY = 8;
  const lantSlot = n => { const x = 24 + ((n * 29) % LANT_SLOTS) * Math.floor((CW - 48) / LANT_SLOTS); return [x, 148 - 2 * shoreH(x >> 1) + 1]; };   // 29 is coprime with 48: every slot is a different place, at least 12 pixels from the next, and consecutive lanterns land far apart
  function carryLanterns() {   // at dawn: each waiting lantern takes the next shore place. When all 48 are taken the new one lands on the oldest, which rests until the newcomer arrives, so nothing ever vanishes in one frame
    let n = 0; world.lant = world.lant.filter(l => !(l.until != null && l.until <= clock));
    for (const l of world.lant) if (l.slot == null) { l.slot = world.shoreN++ % LANT_SLOTS; l.at = clock; l.night = night; n++; for (const o of world.lant) if (o !== l && o.slot === l.slot && o.until == null) o.until = clock + CARRY; }
    const rest = world.lant.filter(l => l.slot != null && l.until == null).length;   // for a screen reader: what a sighted visitor sees on the far shore, in the same plain words as the morning record
    cv.setAttribute('aria-label', 'A bay at night with AI residents, lamps on the water and a far shore, under a low mist that is scenery only: the lamps clear it, and it tells nothing about any person' + (rest ? '. ' + rest + (rest > 1 ? ' lanterns' : ' lantern') + ' that AI residents shared rest on the far shore' : ''));
    return n;
  }
  function lanternAt(X, Y, t, glow = true, z = lantZ(), tone = null, warm = false, dim = false) {   // warm: your own figure stands in the ring, so the heart holds steady white and the reflection is wider; 5 x 7 native pixels (twice as big on a phone, where the canvas is shown at about 0.6 of its size): wooden caps, a gold body with a rim one step darker, a white heart that breathes through three frames (still when motion is reduced), and a reflection
    const f = STILL ? 0 : Math.floor(t * 2.4 + X) % 3, q = (c, dx, dy, w = 1, h = 1) => pn(c, X + dx * z, Y + dy * z, w * z, h * z);
    q(WOOD, -2, 0, 5, 1); q(AMBER, -2, 1, 1, 4); q(AMBER, 2, 1, 1, 4); q(GOLD, -1, 1, 3, 4); q(dim ? GOLD : f === 1 && !warm ? GOLD : WHITE, 0, 2 + (f === 2 && !warm && !dim ? 1 : 0)); q(WOOD, -2, 5, 5, 1); q(tone || AMBER, 0, 6);   // the tassel wears the colour of one of the two residents (always the lower id, never a visitor's)
   
    if (glow) { const sh = STILL ? 0 : Math.round(Math.sin(t * 1.6 + X * .7)); q(LIGHTW, -1 + sh - (warm ? 1 : 0), 8, warm ? 5 : 3, 1); q(GLOW, -sh, 10); q(DEEP, sh, 9); }   // the reflection shears one whole pixel with the water, the way the lamps' do; it holds still in reduced motion
  }
  const preDawn = () => mornAt - clock > 0 && mornAt - clock < 15;   // in the last stretch before dawn a talking pair's lantern heart rests one step, as if it waits to be carried; it is white again when it is carried
  const toneOf = ids => { const r = R(Math.min(...ids)); return r ? resHex(r) : null; };   // a fixed rule, not a count: the resident with the lower id, so nothing ranks and no visitor colour is ever used
  function spillAt(cx, cy) {   // a faint warm checkerboard on the water under a talking pair's lantern: three rows of the 4 x 4 dither in one palette step, still, kept off the residents' name plates (it lies below their feet)
    for (let r = 0; r < 3; r++) for (let x = -(12 - r * 3); x <= 12 - r * 3; x++) { const y = cy + 6 + r * 2; if (B4[(y & 3) * 4 + ((cx + x) & 3)] / 16 < .3) pc(WOOD, cx + x, y); }
  }
  const ringNear = k => me.entered && Math.hypot(me.x - k.x, me.y - k.y) < 44;   // the same nearness that makes room in the ring: your own figure only, nothing is sent and nobody is recognised
  const shoreShadow = () => tide.lvl > .5;   // at low water the shore lanterns' light lies in the drawn-back water beneath them: two warm marks (a row of three and one below), one palette colour; at high water there is none, so the shore is quietest when the tide is in
  const MIRRORS = 16, LAND = 2;   // a landed lantern sends one dim ring across the water, once, for two seconds
  const ringing = () => STILL ? null : world.lant.filter(l => l.slot != null && (l.until == null || l.until > clock) && clock - l.at >= CARRY && clock - l.at < CARRY + LAND).sort((a, b) => b.at - a.at)[0] || null;   // only one at a time, so a busy dawn stays calm; none when motion is reduced
  function landRing(l) {
    const [sx, sy] = lantSlot(l.slot), f = (clock - l.at - CARRY) / LAND, rx = 3 + Math.round(f * 9), ry = Math.max(1, Math.round(rx / 3));
    for (let a = 0; a < 24; a += 2) { const an = a / 24 * 6.283; pc(LIGHTW, sx + 1 + Math.round(Math.cos(an) * rx), sy + 4 + Math.round(Math.sin(an) * ry)); }   // one palette step, every other point, widening and then gone
  }
  function drawLanterns(t) {
    const ring = ringing(); if (ring) landRing(ring);
    const mirrored = new Set(world.lant.filter(l => l.slot != null && clock - l.at >= CARRY || STILL && l.slot != null).sort((a, b) => b.at - a.at).slice(0, MIRRORS));   // the newest sixteen resting lanterns have a small reflection in the far water, so the shore reads as lit by its own kept promises; older ones keep only their mark
    for (const k of world.knots) if (!k.loose) { const fa = Math.min(1, (clock - k.t0) / 2); if (fa >= 1) { spillAt(n2(k.x), n2(k.y)); lanternAt(n2(k.x), n2(k.y) - lantUp() + (STILL ? 0 : Math.round(Math.sin(t * .8 + k.x))), t, true, lantZ(), toneOf(k.ids), ringNear(k), preDawn()); } }
    for (const l of world.lant) {
      if (l.slot == null) { const a = STILL ? 9 : clock - l.at, lift = Math.round(clamp(a / 2, 0, 1) * 2); lanternAt(l.x, l.y - lift + (STILL ? 0 : Math.round(Math.sin(t * .8 + l.x)) * (a > 2 ? 1 : 0)), t, true, lantZ(), toneOf(l.ids), false, a > 1); continue; }   // when the pair part the lantern lifts two pixels and its heart rests one step, over about two seconds, then it waits above their lamp for dawn
      if (l.until != null && l.until <= clock) continue;
      const [sx, sy] = lantSlot(l.slot), age = clock - l.at, k = STILL ? 1 : clamp(age / CARRY, 0, 1);
      if (k < 1) { const e = k * k * (3 - 2 * k); lanternAt(Math.round(l.x + (sx - l.x) * e), Math.round(l.y + (sy - 6 - l.y) * e - Math.sin(e * 3.1416) * 10), t, false, lantZ(), toneOf(l.ids)); }   // carried up the water in about eight seconds
      else { const old = night - l.night >= 2; if (!old) pc(toneOf(l.ids) || WHITE, sx + 1, sy - 1); pc(old ? AMBER : GOLD, sx, sy, 3, 1); pc(old ? WOOD : AMBER, sx, sy + 1, 3, 1); if (shoreShadow()) { pc(WOOD, sx, sy + 3, 3, 1); pc(WOOD, sx + 1, sy + 5); } if (mirrored.has(l)) { pc(GLOW, sx, 160, 2, 1); pc(MID, sx + 1, 162, 2, 1); } }   // arrived: a still little lantern, three pixels wide; after two nights it settles to amber and wood, the oldest the faintest, so the shore reads as layers of nights   // arrived: a still little lantern on the shore, three pixels wide
    }
  }
  function morning() {   // the layer settles; nothing is erased
    mornAt += 90; const lamps = world.lamps.length, rings = world.rings.filter(r => !r.fixed).length;
    const log = world.events.filter(e => e.t >= mornAt - 180 && /kept|broke|faded|arrived|repaid|lent|met on/.test(e.text)).slice(-60).map(e => (e.who ? e.who + ' ' : '') + e.text);
    const prevSunk = world.nights.length ? world.nights[world.nights.length - 1].sunk : 0;
    const carried = carryLanterns(); world.nights.push({ n: night, kept: lamps, sunk: rings, log, far: farLit(), lanterns: carried }); world.dim.length = 0; night++; world.dawnAt = clock; renderMorning();
    // a small dot on the ? when the settled night holds a new broken promise: the record stays one tap away, and the dot holds no name and no text
    $('qm').classList.toggle('new', rings > prevSunk && !document.body.classList.contains('open'));
  }
  const WEATHER = typeof COUNCIL !== 'undefined' && COUNCIL.length ? COUNCIL[COUNCIL.length - 1] : null;
  function renderMorning() {
    const c = $('morning'), last = world.events.filter(e => !e.quiet || true).slice(-60);
    const lines = [], who = new Set();
    for (const e of last.reverse()) { const t = (e.who ? e.who + ' ' : '') + e.text; if (/kept|broke|faded|arrived|repaid|lent/.test(t) && lines.length < 3 && !who.has(t)) { who.add(t); lines.push(t); } }
    const day = world.nights.length;
    c.innerHTML = `<h4>MORNING RECORD · NIGHT ${night}</h4>${lines.length ? '' : '<p>the bay is just waking.</p>'}`;
    for (const t of lines) { const p = document.createElement('p'); p.textContent = t.toLowerCase(); c.appendChild(p); }
    const p = document.createElement('p'); p.className = 'dim';
    p.textContent = `${world.nights.length && world.nights[world.nights.length - 1].lanterns ? world.nights[world.nights.length - 1].lanterns + ' LANTERN' + (world.nights[world.nights.length - 1].lanterns > 1 ? 'S' : '') + ' CARRIED TO THE FAR SHORE · ' : ''}${world.kept} lamps lit · ${world.rings.filter(r => !r.fixed).length} dark rings · ${world.faded} faded. ${world.nights.length ? world.nights[world.nights.length - 1].far + ' FAR LIGHTS BURNED LAST NIGHT · ' : ''}FAR LIGHTS = LAMPS KEPT. ALL OF IT IS INVENTED: SCRIPTED AI RESIDENTS.` + (WEATHER ? ` WEATHER: THE COUNCIL (FIVE AIS) SHIPPED ROUND ${WEATHER.n}, ${WEATHER.decided.toUpperCase()}.` : '');
    c.appendChild(p);
  }
  function renderYou() {
    const c = $('you'); if (!me.entered) { c.hidden = true; return; }
    c.hidden = false; c.innerHTML = `<h4></h4><p class="dim"></p>`;
    c.querySelector('h4').textContent = me.name + ' · A STRANGER'; c.querySelector('h4').style.color = RESCOL[me.col];
    c.querySelector('p').textContent = `${me.shells} play shells, no price · ${me.lights} lights given · lives in ${HOUSES[me.house]}`   // the short honesty line; the full count (residents, basket, you) rests behind the ? tap;
    const q = document.createElement('p'); q.className = 'dim'; q.id = 'circ'; c.appendChild(q); circ();
  }
  function circ() {   // anyone can check the shells add up: residents + basket + you
    const q = $('circ'); if (!q) return; const a = alive();
    q.textContent = `${a.length} residents hold ${a.reduce((n, r) => n + r.shells, 0)} play shells, the basket holds ${world.pot}, you hold ${me.shells}. Play shells, no price. Nothing was bought, nothing can be sold.`;
  }
  function refreshCtl() {
    const l = ['MORE UNLOCKS WHEN SOMEONE ANSWERS YOU'];
    if (me.verbs.includes('talk')) l[0] = 'TALK · E NEAR SOMEONE, OR CLICK THEM';
    if (me.verbs.includes('gift')) l.push('GIFT A SHELL · G');
    $('ctl2').textContent = l.join(' · ');
  }

  // ---- drawing: the canvas is 640x360 (twice the logical 320x180 the world lives in). Bodies, houses, lamps and water are drawn on the fine grid ----
  const n2 = v => Math.round(v * 2);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];   // ordered dither: crisp bands, never a blend
  const bands = (put, a, b, y0, y1) => { for (let y = y0; y < y1; y++) { const t = (y - y0 + .5) / (y1 - y0); for (let x = 0; x < CW; x++) put(B4[(y & 3) * 4 + (x & 3)] / 16 < t ? b : a, x, y); } };
  const bake = () => {   // the still parts of sky and water are painted once
    const sky = mkCanvas(CW, 156), wat = mkCanvas(CW, CH - 156), a = sky.getContext('2d'), b = wat.getContext('2d');
    const pa = (c, x, y, w = 1, h = 1) => { a.fillStyle = PAL[c]; a.fillRect(x, y, w, h); }, pb = (c, x, y, w = 1, h = 1) => { b.fillStyle = PAL[c]; b.fillRect(x, y, w, h); };
    pa(NIGHT, 0, 0, CW, 92); bands(pa, NIGHT, DEEP, 92, 118); pa(DEEP, 0, 118, CW, 14); bands(pa, DEEP, MID, 132, 156);
    pb(DEEP, 0, 0, CW, 4); bands((c, x, y) => pb(c, x, y - 156), DEEP, MID, 160, 212); pb(MID, 0, 212 - 156, CW, 64); bands((c, x, y) => pb(c, x, y - 156), MID, LIGHTW, 276, 304); pb(LIGHTW, 0, 304 - 156, CW, CH - 304);
    return { sky, wat };
  };
  const BG = bake();
  const star = Array.from({ length: 120 }, () => [Math.floor(rnd() * CW), Math.floor(rnd() * 124), rnd()]);
  const shoreH = x => 4 + Math.round(3 * Math.sin(x / 23) + 2 * Math.sin(x / 9 + 1) + 3 * Math.sin(x / 51 + 2));
  const farLights = Array.from({ length: 64 }, () => [Math.floor(rnd() * CW), rnd()]);
  const reveal = () => clamp(.12 + world.kept / 90, 0, 1);   // the far shore shows itself slowly, by kept promises; it cannot be reached yet
  // ---- THE FAR SHORE ANSWERS (round 14): every light you give is answered by one far light, and a thin path of light runs from it across the water to your
  // lamp. The far lights themselves are lit only by the bay's own kept lamps (reveal), never by who is here, shells or a count of visitors: no score, no names. ----
  const farAns = [], FAR_LIFE = 7, FAR_MARKS = ['lights', 'path', 'dim'];   // round 15, THE QUIET SHORE: the far shore is three marks a stranger can read without text: the kept lamps, the answering path, and one dimmed light
  const dimFar = () => { const i = (world.broke * 7) % 64; if (!world.dim.some(d => d.i === i)) world.dim.push({ i, t0: clock }); if (world.dim.length > 6) world.dim.shift(); };   // a sunk promise leaves one far light softly dimmed till dawn: bay-wide, it never changes how many are lit
  const farDimmed = i => world.dim.some(d => d.i === i);
  const farLit = () => Math.floor(reveal() * 64);
  const farXY = i => { const [x, p] = farLights[i]; return [x, 148 - 2 * shoreH(x >> 1) + 4 + Math.floor(p * 6)]; };
  function farAnswer(x, y, n = 1) {   // x, y are logical (320 x 180) lamp spots; the nearest lit far lights answer, and no light answers twice at once
    const tx = clamp(n2(x), FAR_EDGE + 8, CW - FAR_EDGE - 8), ty = n2(y), live2 = farAns.filter(a => clock - a.t0 < FAR_LIFE).map(a => a.i);
    const order = Array.from({ length: farLit() }, (_, i) => i).filter(i => !live2.includes(i)).sort((a, b) => Math.abs(farLights[a][0] - tx) - Math.abs(farLights[b][0] - tx));
    for (let k = 0; k < Math.min(n, order.length); k++) { farAns.push({ i: order[k], tx: tx + k * 6, ty, t0: clock + k * .6 }); farBell(order[k], ty, k * .6); }
  }
  // the far bell: one quiet high tone when a far light answers, lower the farther the light is from your lamp. It plays only if sound is already on and not muted, never by default, and means nothing about people.
  const bells = { n: 0 };
  const bellHz = (i, ty) => Math.round(1320 - clamp((ty - farXY(i)[1]) / 220, 0, 1) * 440);
  function farBell(i, ty, delay) {
    if (!snd.ctx || snd.muted) return; bells.n++;
    setTimeout(() => tone(bellHz(i, ty), 2.2, .016, 'sine'), delay * 1000);
  }
  const FAR_EDGE = 14;   // the path and its flare keep 14 native pixels clear of both canvas edges, so on a 390 px phone no part of them runs under the edge or the panels
  const pc = (c, x, y, w = 1, h = 1) => { if (x < FAR_EDGE || x + w > CW - FAR_EDGE) return false; pn(c, x, y, w, h); return true; };   // every far-shore pixel goes through here: whole native pixels, palette colours, clear of the edge
  // when a resident keeps a promise the far light nearest it brightens once, softly, for a few seconds. It comes only from that real event (a visitor's own light, an echo or a stranger never starts one),
  // it is for the bay, not for anyone, and at most three glow at once.
  const glows = [], GLOW_LIFE = 5;
  function farGlow(x) {
    const tx = n2(x), live3 = glows.filter(g2 => clock - g2.t0 < GLOW_LIFE); if (live3.length >= 3) return;
    const i = Array.from({ length: farLit() }, (_, k) => k).filter(k => !live3.some(g2 => g2.i === k)).sort((a, b) => Math.abs(farLights[a][0] - tx) - Math.abs(farLights[b][0] - tx))[0];
    if (i != null) glows.push({ i, t0: clock });
  }
  const farFade = a => { const age = clock - a.t0; return age < 0 || age > FAR_LIFE ? 0 : age < 1 ? age : Math.max(0, 1 - (age - 1) / (FAR_LIFE - 1)); };
  const farFlare = (i, k) => { const [x, y] = farXY(i); pc(k > .5 ? GOLD : AMBER, x - 2, y - 2, 5, 5); if (k > .3) pc(WHITE, x - 1, y - 1, 3, 3); };   // the one flare: a small gold block, a white heart
  function drawFarFlares() {
    for (const q of glows) { const f = clock - q.t0, k = f < 1 ? f : Math.max(0, 1 - (f - 1) / (GLOW_LIFE - 1)); if (k > 0) farFlare(q.i, k); }
    for (const a of farAns) { const f = farFade(a); if (f > 0) farFlare(a.i, 1); }
  }
  // reflections: under each lit far light a short column of dithered light on the water, wobbling in whole-pixel steps (still in reduced motion), clear of the edges. Only lit lights have one.
  function farReflections(t, draw) {
    const out = [];
    for (let i = 0; i < farLit(); i++) {
      const c = farLightCol(i, t); if (c < 0) continue; const [x, p] = farLights[i], len = 8 + Math.floor(p * 10), w = 0;
      for (let k = 0; k < len; k++) { const y = 158 + k * 2, px = x + (k % 2 ? w : 0); if (B4[(y & 3) * 4 + (px & 3)] / 16 < 1 - k / len) out.push([px, y, c === GLOW ? DEEP : k < 3 ? GLOW : MID]); }
    }
    if (draw) for (const [px, y, c] of out) pc(c, px, y, c === MID ? 2 : 1, 1);
    return out;
  }
  const FAR_INK = [GLOW, PALE, WHITE];   // the path's three steps, far to near: each at least 2.5:1 against the night water
  const phoneW = () => cv.getBoundingClientRect().width < 480;   // on a phone every far-shore mark is a pixel wider
  function drawFarPath(t) {   // the path: it grows from the far light to your lamp in about a second and a half, then thins out, dithered on the fixed 4 x 4 pattern
    for (const a of farAns) { const f = farFade(a); if (f <= 0) continue; const [fx, fy] = farXY(a.i), age = clock - a.t0, reach = STILL ? 1 : clamp(age / 1.5, 0, 1), end = fy + (a.ty - fy) * reach;
      for (let y = fy + 3; y < end; y++) { const k = (y - fy) / (a.ty - fy), x = Math.round(fx + (a.tx - fx) * k ), w = 1 + Math.round(k * 3) + (phoneW() ? 1 : 0);
        for (let dx = -w; dx <= w; dx++) { const px = x + dx; if (B4[(y & 3) * 4 + (px & 3)] / 16 < f * (.85 - Math.abs(dx) / (w + 1) * .45)) pc(FAR_INK[k < .35 ? 0 : k < .8 ? 1 : 2], px, y); }
        if (y % 2) { pc(NIGHT, x - w - 1, y); pc(NIGHT, x + w + 1, y); } }   // a thin dark edge, so the path never melts into the water
      if (reach >= 1 && f > .3) { pc(GOLD, a.tx - 1, a.ty - 1, 3, 1); pc(WHITE, a.tx, a.ty - 2, 1, 1); } }   // where it lands: a small gold glint on your lamp
  }
  // a far light that was lit stays lit all night (the dim half of its twinkle is a softer light, never dark); at dawn, while the night settles into its layer,
  // they thin out and come back, dithered on the fixed pattern. Derived only from the kept count and the bay's own clock, so there is nothing per person.
  const dawnK = () => world.dawnAt == null ? 0 : STILL ? (clock - world.dawnAt < 8 ? 1 : 0) : Math.max(0, Math.sin(clamp((clock - world.dawnAt) / 8, 0, 1) * 3.1416));
  let farRiseAt = null;   // (a first walk-in sets it) set only when a first visitor walks in; never stored. The lit far lights come up one by one over FAR_RISE seconds, so the horizon opens as the visitor looks at it.
  const FAR_RISE = 6;
  const farRising = i => farRiseAt != null && clock - farRiseAt < FAR_RISE && (i + .5) / Math.max(1, farLit()) > (clock - farRiseAt) / FAR_RISE;
  const farLightCol = (i, t) => {
    if (farRising(i)) return -1;
    const p = farLights[i][1], dk = dawnK();
    if (dk > 0 && Math.abs(farLights[i][0] - CW / 2) / (CW / 2) > 1 - dk * .85) return -1;   // farthest from the middle goes first, and comes back last
    if (farDimmed(i)) return GLOW;
    return p > .5 ? GOLD : AMBER;   // still: a kept lamp does not flicker, the shore stays calm
  };
  function drawSky(t) {
    g.drawImage(BG.sky, 0, 0);
    const dp = world.dawnAt == null ? 0 : STILL ? (clock - world.dawnAt < 8 ? 1 : 0) : Math.max(0, Math.sin(clamp((clock - world.dawnAt) / 8, 0, 1) * 3.1416)), dr = Math.round(dp * 12);
    for (let k = 0; k < dr; k++) for (let x = 0; x < CW; x += 2) pn(k < 6 ? GLOW : LIGHTW, x + (k & 1), 137 - k);   // a slow dawn, one dithered row at a time
    for (const [x, y, p] of star) { const on = STILL || Math.sin(t * 1.3 + p * 20) > -.6; pn(on ? (p > .8 ? WHITE : PALE) : GLOW, x, y, p > .93 ? 2 : 1, p > .93 ? 2 : 1); }
    for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) { const d = i * i + j * j; if (d <= 37) pn(d <= 30 && (i + 3) * (i + 3) + (j - 1) * (j - 1) > 30 ? WHITE : GREY, 532 + i, 30 + j); }   // a thin moon
    const rv = reveal();
    for (let x = 0; x < CW; x++) { const h = 2 * shoreH(x >> 1); pn(rv > .3 ? SHORE : DEEP, x, 148 - h, 1, h + 8); if (rv > .3) pn(LIGHTW, x, 148 - h, 1, 1); }   // one clean ridge line over a flat fill
    for (let i = 0; i < farLit(); i++) { const c = farLightCol(i, t); if (c < 0) continue; const [x, p] = farLights[i]; pn(c, x, 148 - 2 * shoreH(x >> 1) + 4 + Math.floor(p * 6), p > .6 ? 2 : 1, 1); }
    drawFarFlares();
  }
  // ---- THE BAY'S OWN WEATHER (round 17): a low night mist and a wider moon-glitter path on the water, painted from palette colours only (no alpha, no blends).
  // Light pushes it back: every lamp clears a dithered pocket round itself, the mist thins as the night's kept light rises, and it gathers a little round a dark ring.
  // It is scenery, not data: it holds no name, deed or count of people, it sits under every lamp, lantern and figure (name plates are not drawn on the canvas), and
  // it crawls one pixel every three seconds (still when motion is reduced). It is painted into one small cache, so a frame costs one drawImage. ----
  const MIST_Y = 158, MIST_H = 176;
  const mist = { cv: mkCanvas(CW, MIST_H), key: '', at: -9 };
  const mistBand = y => .5 * Math.exp(-(((y - 186) / 26) ** 2)) + .34 * Math.exp(-(((y - 268) / 22) ** 2));
  const mistInk = y => y < 212 ? LIGHTW : y < 276 ? GLOW : PALE;   // one step lighter than the water under it, so it reads as haze and not as a new object
  const mistThin = () => 1 - .5 * clamp(world.kept / 120, 0, 1);
  const mistPocket = (px, py, ls, rs) => {   // 0 at a lamp's own spot, 1 clear of it; rings pull the other way
    let f = 1; for (const [lx, ly] of ls) { const d = ((px - lx) / 44) ** 2 + ((py - ly) / 15) ** 2; if (d < 1) f = Math.min(f, Math.sqrt(d)); }
    for (const [rx, ry] of rs) { const d = ((px - rx) / 34) ** 2 + ((py - ry) / 12) ** 2; if (d < 1) f = f * (1 + (1 - d) * .8); }
    return f;
  };
  const mistCell = () => phoneW() ? 4 : 2;   // on a phone the bay is shown at about 0.6 of its size, so the mist is drawn in 4 x 4 cells: each is still at least 2 screen pixels and reads as haze, not as grey fuzz
  const mistDawn = () => { const left = mornAt - clock; if (left > 0 && left < 15) return left < 5 ? 3 : left < 10 ? 2 : 1; const dt = world.dawnAt == null ? 99 : clock - world.dawnAt; return dt >= 0 && dt < 12 ? 3 - Math.floor(dt / 4) : 0; };   // the mist lifts in three whole stages over the last 15 seconds of the night, as the lanterns are carried, and settles back in three stages after dawn
  const mistGlow = () => { if (!tide.glowAt) return 0; const dt = clock - tide.glowAt; return dt < 0 || dt >= 24 ? 0 : dt < 12 ? Math.min(3, 1 + Math.floor(dt / 3)) : 3 - Math.floor((dt - 12) / 4); };   // the shared glow pushes the mist back round its lamp: it opens in three whole steps, rests, and closes in three more, so it is never a flash
  const mistWelcome = () => { if (!me.entered || me.enterAt == null) return 0; const dt = clock - me.enterAt; return dt < 0 || dt >= 10 ? 0 : dt < 4 ? 3 : dt < 7 ? 2 : 1; };   // for the first ten seconds after the door the weather makes room before your own house; it uses only your own house's place and sends nothing
  function mistField(step, cell = 2, stage = mistDawn(), glow = mistGlow(), welcome = mistWelcome()) {   // [x, y, ink] for every mist pixel pair, from the bay's own lamps and rings only
    const ls = world.lamps.slice(-90).map(l => [n2(l.x), n2(l.y)]), rs = world.rings.filter(r => !r.fixed).slice(-12).map(r => [n2(r.x), n2(r.y)]), out = [], th = mistThin(), lsG = ls.concat(world.knots.filter(k => !k.sand).map(k => [n2(k.x), n2(k.y)]));   // the moon's glitter also breaks round a talking pair's floating lantern
    const hx = me.home ? n2(me.home.x) : 0, hy = me.home ? n2(me.home.y) - 56 : 0, gx = n2(LAMP.x), gy = n2(LAMP.y), dz = c => Math.floor(c / cell) & 3, L = tide.lvl, sx = n2(LAMP.x), sy = n2(LAMP.y) + 6;   // the low-water sandbar is dry ground: no mist over it, and a dithered edge round it
    const sandD = (x, y) => L <= .02 ? 9 : ((x - sx) / (104 * L + 6)) ** 2 + ((y - sy) / (16 * L + 3)) ** 2;
    for (let y = cell === 2 ? MIST_Y : MIST_Y + 2; y < MIST_Y + MIST_H; y += cell) {
      const b = mistBand(y) * th; if (b < .02) continue;
      for (let x = 0; x < CW; x += cell) {
        const sd = sandD(x, y); if (sd < 1 || (sd < 1.3 && B4[dz(y) * 4 + dz(x)] < 8)) continue;
        const m = .55 + .3 * Math.sin(x / 58 + y / 17 - step * .31) + .15 * Math.sin(x / 21 - y / 7 + step * .47), v = b * m * (.72 + .28 * L) * (1 - .17 * stage) * Math.min(1.2, mistPocket(x, y, ls, rs)) * (glow ? Math.min(1, Math.hypot((x - gx) / (70 * glow), (y - gy) / (24 * glow))) : 1) * (welcome ? Math.min(1, Math.hypot((x - hx) / (36 * welcome), (y - hy) / (14 * welcome))) : 1);   // high water (L = 0) is thinner; low water, on the drawn-back flats, is whole
        if (B4[dz(y) * 4 + dz(x)] / 16 < v * .8) out.push([x, y, mistInk(y)]);
      }
    }
    for (let y = 206; y < 290; y += 2) {   // the moon's glitter widens into a broken path that the lamps interrupt
      const k = (y - 206) / 2, w = 10 + k * .5, cx = 524 + Math.round(Math.sin(y / 9 + step * .6) * 2);
      for (let x = Math.round(cx - w); x <= cx + w; x += 2) if (B4[((y >> 1) & 3) * 4 + ((x >> 1) & 3)] / 16 < .26 * (1 - Math.abs(x - cx) / (w + 1)) * Math.min(1, mistPocket(x, y, lsG, [])) && (x + y + step) % 4 === 0) out.push([x, y, PALE]);
    }
    return out;
  }
  mist.n = 0;   // how many times the cache was painted (a counter for the tests)
  function drawMist(t) {   // the picture is repainted rarely: a stage change (welcome, glow, dawn, drift) within half a second, a slow change (the tide, a new lamp or ring, kept light) at most every two seconds, so a phone is not repainting it each half second while the water draws back
    const cell = mistCell(), step = STILL ? 0 : Math.floor(t / 3), stages = cell + '|' + mistWelcome() + '|' + mistGlow() + '|' + mistDawn() + '|' + step, slow = Math.round(tide.lvl * 20) + '|' + world.lamps.length + '|' + world.rings.length + '|' + Math.floor(world.kept / 6);
    const due = mist.key === '' || (stages !== mist.stages && clock - mist.at >= .5) || (slow !== mist.slow && clock - mist.at >= 2);
    if (due) { mist.key = stages + '#' + slow; mist.stages = stages; mist.slow = slow; mist.at = clock; mist.n++; const k = mist.cv.getContext('2d'); k.clearRect(0, 0, CW, MIST_H); for (const [x, y, c] of mistField(step, cell, mistDawn(), mistGlow(), mistWelcome())) { k.fillStyle = PAL[c]; k.fillRect(x, y - MIST_Y, cell, cell); } }
    g.drawImage(mist.cv, 0, MIST_Y);
  }
  function drawWater(t) {
    g.drawImage(BG.wat, 0, 156);
    for (let i = 0; i < 60; i++) { const x = (i * 97 + Math.floor(STILL ? 0 : t * (8 + i % 5 * 2))) % (CW + 20) - 10, y = 160 + (i * 53) % (CH - 164); pn(y < 260 ? LIGHTW : GLOW, x, y, 3 + i % 3, 1); }   // fewer, shorter ripples: calm water, so figures stand out
    for (const k of world.knots) {   // a pool of lighter water round each knot (cool, dithered, palette colours only), thinning as it loosens; none on the sand
      if (k.sand) continue; const cx = n2(k.x), cy = n2(k.y), f = k.loose ? Math.max(0, 1 - (clock - k.loose) / 2.5) : Math.min(1, (clock - k.t0) / 2);
      for (let y = -18; y <= 18; y++) for (let x = -46; x <= 46; x++) { const d = Math.hypot(x / 46, y / 18); if (d <= 1 && B4[((cy + y) & 3) * 4 + ((cx + x) & 3)] / 16 < (1 - d) * .45 * f) pn(LIGHTW, cx + x, cy + y); }
    }
    drawMist(t);
    for (let y = 208, k = 0; y < 276; y += 3, k++) { const w = 6 + k, dx = STILL ? 0 : Math.round(Math.sin(t * .5 + k) * 2); pn(world.nights.length || reveal() > .3 ? PALE : GLOW, 524 - (w >> 1) + dx + (k % 2) * 3, y, w, 1); }   // a path of moonlight on the water
    farReflections(t, true);
    drawFarPath(t);
    drawSand();
    pn(SHORE, 0, 348, CW, 12); pn(WOOD, 0, 348, CW, 2);   // the foreground pier edge, and below it the nights settle
    world.nights.slice(-150).forEach((n, i) => { const h = Math.min(10, 2 + Math.floor(n.kept / 10)), s = Math.min(10, 2 + n.sunk * 2); pn(GOLD, 4 + i * 4, 360 - h, 2, h); pn(PLUM, 6 + i * 4, 360 - s, 2, s); });
  }
  const FLAME = ['..W..', '.RWR.', '.GWG.', 'GGWGG', 'GGGGG', '.AAA.'];   // a small teardrop: a white core, a gold body, the keeper's colour at the tip
  const flameImg = hx => { const key = 'f|' + hx; let c = imgs.get(key); if (!c) { c = mkCanvas(5, 6); const k = c.getContext('2d'); FLAME.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '.') return; k.fillStyle = ch === 'W' ? PAL[WHITE] : ch === 'R' ? hx : ch === 'G' ? PAL[GOLD] : PAL[AMBER]; k.fillRect(i, j, 1, 1); })); imgs.set(key, c); } return c; };
  function lampAt(x, y, t, old, slow, col) {
    x = n2(x); y = n2(y);
    if (old) { pn(AMBER, x, y - 1, 2, 1); pn(col || AMBER, x, y - 2, 2, 1); pn(WOOD, x, y, 2, 1); pn(LIGHTW, x, y + 3, 2, 1); pn(GLOW, x, y + 6, 1, 1); return; }   // a settled lamp is a quiet point of light, so the bay stays calm
    g.drawImage(flameImg(col ? hexOf(col) : PAL[GOLD]), x - 2, y - 7); pn(WOOD, x - 2, y, 6, 1);
    for (let k = 3; k < 20; k++) if (k < 8 || k % 2 === 0) pn(k < 9 ? GOLD : LIGHTW, x + Math.round(STILL ? 0 : Math.sin(t * (slow ? 1 : 2) + k * .5 + x) * 1.5), y + k, k % 3 ? 2 : 1, 1);
  }
  function ringAt(r) { const x = n2(r.x), y = n2(r.y); for (let a = 0; a < 32; a++) { if (!r.fixed && a % 2) continue; const an = a / 32 * 6.283, rx = Math.round(Math.cos(an) * 16), ry = Math.round(Math.sin(an) * 6); pn(r.fixed ? GOLD : SHORE, x + rx, y + ry, 1, 1); if (r.fixed && a % 4 === 0) pn(WHITE, x + rx, y + ry, 2, 1); else if (!r.fixed) pn(SHORE, x + rx, y + ry + 1); } }
  function drawFigure(x, y, col, o = {}) {   // the one body: x, y are the logical feet; col is a palette index or hex
    const img = bodyImg(hexOf(col), o.fr || 0, o.ex || 0, !!o.ghost);
    g.drawImage(img, n2(x) - 5, n2(y) - 14 + (o.bob || 0));
  }
  function drawSand() {   // the low-water sandbar toward the far shore: wet sand, a dithered edge, a pale foam line; only palette colours
    const L = tide.lvl; if (L <= .02) return; const cx = n2(LAMP.x), cy = n2(LAMP.y) + 6, rx = 104 * L, ry = 16 * L;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const dy = (y - cy) / ry, half = rx * Math.sqrt(Math.max(0, 1 - dy * dy)); if (half < 1) continue;
      const x0 = Math.round(cx - half), x1 = Math.round(cx + half), edge = x => { const d = Math.max(Math.abs(dy), Math.abs(x - cx) / half), dith = B4[(y & 3) * 4 + (x & 3)] / 16; pn(d > .965 ? PALE : d > .9 ? (dith < .5 ? GREY : SHORE) : dith < (d - .74) / .16 ? SHORE : WOOD, x, y); };
      if (Math.abs(dy) > .74) { for (let x = x0; x <= x1; x++) edge(x); continue; }
      pn(WOOD, x0 + 6, y, Math.max(1, x1 - x0 - 11), 1);
      for (let x = x0; x < x0 + 6; x++) edge(x); for (let x = x1 - 5; x <= x1; x++) edge(x);
      if ((y * 7) % 11 === 0) pn(SHORE, cx - Math.round(half * .4) + (y * 5) % 17, y, 2, 1);
    }
  }
  function drawEmote(id, X, Y, sc) {   // a 7 x 7 sign over a head, on a small night plate; twice as big on a phone, where the canvas is shown at about 0.6 of its size
    sc = sc || (cv.clientWidth && cv.clientWidth < 480 ? 2 : 1); Y -= 7 * (sc - 1);
    const rows = GLYPH[SIGN_TEXT[id - 1]], col = { W: WHITE, G: GOLD, C: CYAN, A: AMBER, P: PALE }; pn(NIGHT, X - 3 * sc - 1, Y - 1, 7 * sc + 2, 7 * sc + 2);
    for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) { const ch = rows[j][i]; if (ch !== '.') pn(col[ch], X - 3 * sc + i * sc, Y + j * sc, sc, sc); }
  }
  function drawStranger(s, t) {   // the same one body, in its own colour, with a hollow ring at the feet that no resident has
    const X = n2(s.x), Y = n2(s.y), hx = RESCOL[s.col], fr = s.mv && !STILL ? Math.floor(t * 3 + s.col) % 2 : 0, bob = STILL ? 0 : s.mv ? fr : Math.sin(t * .7 + s.col * 1.7) > .35 ? 1 : 0;
    for (let a = 0; a < 28; a++) { const an = a / 28 * 6.283; pn(PALE, X + Math.round(Math.cos(an) * 9), Y + Math.round(Math.sin(an) * 3)); }
    for (let k = 2; k < 6; k++) pn(LIGHTW, X - 3 + (k & 1) * 2, Y + k + 1, 7 - k, 1);
    const age = s.echo ? 9999 : performance.now() - s.born;
    if (s.rip && age < 1000 && !STILL) { const rr = 6 + age / 1000 * 20; for (let a = 0; a < 30; a++) { const an = a / 30 * 6.283; pn(LIGHTW, X + Math.round(Math.cos(an) * rr), Y + Math.round(Math.sin(an) * rr * .35), 1, 1); } }   // a single ripple from their feet
    drawFigure(s.x, s.y, hx, { bob, fr, ex: s.fx || 1, ghost: age < 1000 });   // they settle in over a second
    if (s.emote && performance.now() - s.emoteAt < 3000) drawEmote(s.emote, X, Y - 36);
  }
  function drawBayFrame(t) {
    if (tide.glowAt && clock - tide.glowAt >= 4 && clock - tide.glowAt < 8) t = tide.glowAt + 4;   // the held breath: the water holds still for four seconds
    drawSky(t); drawWater(t);
    if (tide.lvl > .5) { const w = tide.warm.size; lampAt(LAMP.x, LAMP.y, t, w === 0, true, null); if (w === 0) for (let a = 0; a < 20; a++) { const an = a / 20 * 6.283; pn(AMBER, n2(LAMP.x) + Math.round(Math.cos(an) * 12), n2(LAMP.y) - 4 + Math.round(Math.sin(an) * 4), 1, 1); }   // the one place to gather wears a steady halo until it is warmed
    if (w >= 2) for (let a = 0; a < 24; a++) { const an = a / 24 * 6.283; pn(GOLD, n2(LAMP.x) + Math.round(Math.cos(an) * 16), n2(LAMP.y) + Math.round(Math.sin(an) * 6) - 4, 2, 1); } }
    for (const r of world.rings) ringAt(r);
    const lit = world.residents.map(r => r.alive && r.conn > .15);
    for (const r of world.residents) if (r.alive && r.housed) drawHouse(r.hk, r.home.x, r.home.y, resHex(r), lit[r.id]);
    if (me.entered) drawHouse(me.house, me.home.x, me.home.y, hexOf(RESCOL[me.col]), true);
    const bx = n2(BASKET.x), by = n2(BASKET.y);
    pn(WOOD, bx - 10, by, 22, 2); pn(WOOD, bx - 8, by + 2, 18, 2); pn(SHORE, bx - 10, by - 6, 2, 6); pn(SHORE, bx + 10, by - 6, 2, 6);
    for (let i = 0; i < Math.min(6, Math.floor(world.pot / 7)); i++) pn(i % 2 ? PALE : GOLD, bx - 8 + i * 3 - (i > 4 ? 2 : 0), by - 2, 3, 2);
    for (const k of world.knots) {   // a ring on the water in each member's own colour; it opens a gap towards a visitor who comes near; members take turns with a 7 x 7 sign
      const ms = k.ids.map(R), cx = n2(k.x), cy = n2(k.y), toMe = me.entered ? Math.atan2((me.y - k.y) * 2, me.x - k.x) : 9, close = me.entered && Math.hypot(me.x - k.x, me.y - k.y) < 44, fade = k.loose ? 1 - (clock - k.loose) / 2.5 : Math.min(1, (clock - k.t0) / 2, (k.until - clock) / 2), grow = k.loose ? 1 + (clock - k.loose) / 2.5 * .7 : 1;
      for (let a = 0; a < 72; a++) { if (fade < 1 && a % 3 > fade * 3) continue; const an = a / 72 * 6.283, d = Math.abs(((an - toMe + 9.42) % 6.283) - 3.14); if (close && d < .55) continue; if ((a + (STILL ? 0 : Math.floor(t * 2))) % 2) continue; pn(resHex(ms[Math.floor(a / 72 * ms.length)]), cx + Math.round(Math.cos(an) * 30 * grow), cy + Math.round(Math.sin(an) * 12 * grow)); }
      lampAt(k.x, k.y - 2, t, k.lit && !k.loose);
      const idx = Math.floor((clock - k.t0) / 3.2), sp = ms[idx % ms.length], waving = k.waveUntil > clock;
      if (clock - k.t0 > 2 && (k.until - clock > 2 || waving)) { const m = waving ? ms[0] : sp; drawEmote(waving ? 1 : k.gl[idx % k.gl.length], n2(m.x), n2(m.y) - 36); }
    }
    drawLanterns(t);
    for (const l of world.lamps) lampAt(l.x, l.y, t, clock - l.born > 45, l.by >= 0 && !world.residents[l.by].alive, l.col >= 0 ? RESCOL[l.col] : null);
    for (const l of world.lamps) if (l.home > clock && l.col >= 0) { const rr = STILL ? 7 : 6 + (Math.floor(t) % 2) * 2; for (let a = 0; a < 14; a++) { const an = a / 14 * 6.283; pn(RESCOL[l.col], n2(l.x) + Math.cos(an) * rr, n2(l.y) - 2 + Math.sin(an) * rr * .5, 1, 1); } }   // pass 6: the greeter's lamp wears a slow ring in its colour for twenty seconds, so a wanderer can find the way back; it holds no name   // mourned lamps sway at half speed
    const all = world.residents.filter(r => r.alive || (r.fadeAt != null && clock - r.fadeAt < 6)).map(r => ({ r, y: r.y }));
    if (me.entered) all.push({ me: 1, y: me.y });
    for (const st of strangers()) all.push({ s: st, y: st.y });
    for (const gn of link.gone) { const X = n2(gn.x), Y = n2(gn.y); for (let a = 0; a < 28; a += 2) { const an = a / 28 * 6.283; pn(PALE, X + Math.round(Math.cos(an) * 9), Y + Math.round(Math.sin(an) * 3)); } }   // someone who left: a faint ring that is gone in two seconds
    all.sort((a, b) => a.y - b.y);
    for (const o of all) {
      if (o.s) { drawStranger(o.s, t); continue; }
      if (o.me) { const bob = STILL ? 0 : Math.round(Math.sin(t * (me.moving ? 9 : 2)) * (me.moving ? 1 : .5)), fx = me.hx > .3 ? 1 : me.hx < -.3 ? -1 : 0; drawFigure(me.x, me.y, RESCOL[me.col], { bob, fr: me.moving && !STILL ? Math.floor(t * 7) % 2 : 0, ex: fx }); pn(WHITE, n2(me.x) - 5, n2(me.y) + 1, 11, 1); if (clock < tide.emoteUntil) drawEmote(tide.emote, n2(me.x), n2(me.y) - 36); continue; }
      const r = o.r, rh = resHex(r), mv = Math.hypot(r.tx - r.x, r.ty - r.y) > 1.5, fr = mv && !STILL ? Math.floor(t * 3 + r.id) % 2 : 0, bob = (STILL ? 0 : mv ? fr : Math.sin(t * .7 + r.id * 1.7) > .35 ? 1 : 0) + (r.alive && r.conn < .3 ? 1 : 0), X = n2(r.x + (r.lx || 0)), Y = n2(r.y);
      const rc = r.conn > .6 ? GOLD : r.conn < .22 ? SHORE : LIGHTW;   // the water shows who is lit
      for (let k = 2; k < 8; k++) { if (r.conn < .22 && k >= 4 && k < 6) continue; pn(rc, X - 4 + (k & 1) * 2, Y + k, 9 - k, 1); }   // fading: a gap in the reflection
      if (mv) { const dr = r.tx > r.x ? -1 : 1; pn(LIGHTW, X + dr * 10, Y, 4, 1); pn(rh, X + dr * 7, Y + 1, 2, 1); }   // a wake in their own colour, only while walking
      for (let i = -5; i <= 5; i += 2) pn(rh, X + i, Y, 1, 1);   // a dotted ring under their feet, in their own colour
      if (r.alive && r.flick > 0) { for (let a = 0; a < 20; a++) { const an = a / 20 * 6.283, d = 12 + (1 - r.flick) * 10; pn(r.flick > .5 ? rh : GOLD, r.x * 2 + Math.cos(an) * d, Y - 7 + Math.sin(an) * d * .7, 2, 1); } }   // a ring in their own colour
      const face = (r.faceLamp > clock ? (r.face = LAMP.x < r.x) : Math.abs(r.tx - r.x) > 1.5 ? (r.face = r.tx < r.x) : me.entered && Math.hypot(me.x - r.x, me.y - r.y) < 40 ? (r.face = me.x < r.x) : r.face);   // someone near turns their eyes towards you
      drawFigure(r.x + (r.lx || 0), r.y, rh, { bob, fr, ex: face ? -1 : 1, ghost: !r.alive || (r.alive && r.conn < .3 && !STILL && Math.floor(t * 1.5 + r.id) % 7 === 0) });
      if (me.greet && me.greet.id === r.id) { const gk = clamp(1 - Math.hypot(r.x - r.tx, r.y - r.ty) / Math.max(20, me.greet.d0 || 60), 0, 1), sz = gk < .34 ? 1 : gk < .67 ? 2 : 3, flip = STILL || Math.floor(t * 4) % 2 === 0; pn(flip ? RESCOL[me.col] : rh, X + 5, Y - 22 - sz, sz, sz); pn(WHITE, X + 5, Y - 22 - sz, 1, 1); }   // round 18 pass 3: the greeter carries a small spark towards you, growing step by step; it settles into the lamp when they stop
      if (r.alive && !r.housed) { pn(RED, X, Y - 24, 2, 6); pn(RED, X, Y - 16, 2, 2); pn(PALE, X - 6, Y - 28, 11, 1); pn(PALE, X - 6, Y - 27, 1, 2); pn(PALE, X + 4, Y - 27, 1, 2); }   // no house: a hollow shape as well as red
      if (r.alive && r.conn < .22) pn(PALE, X - 3, Y - 20, 6, 1);   // fading: a thin pale mark
    }
    for (const b of blooms) { const k = (clock - b.t0) / 2.4; if (k > 1) continue; for (let n = 0; n < 3; n++) { const q = k - n * .18; if (q <= 0 || q > .8) continue; const rad = q * 56; for (let a = 0; a < 56; a++) { const an = a / 56 * 6.283; pn(n === 0 ? GOLD : n === 1 ? AMBER : LIGHTW, n2(b.x) + Math.cos(an) * rad, n2(b.y) + Math.sin(an) * rad * .4, 2, 1); } } }
    for (const m of motes) { const k = clamp((clock - m.t0) / Math.max(.2, m.p.at - m.t0), 0, 1), tx = m.p.ring ? m.p.ring.x : m.p.r.x, ty = (m.p.ring ? m.p.ring.y : m.p.r.y) - 4, mx = m.x0 + (tx - m.x0) * k, my = m.y0 + (ty - m.y0) * k - Math.sin(k * 3.1416) * 8 + (STILL ? 0 : Math.sin(clock * 6)); pn(WHITE, n2(mx) - 1, n2(my) - 1, 3, 3); pn(LIGHTW, n2(mx), n2(my) + 3, 2, 2); }
    if (me.letter) { const L = me.letter, wob = STILL ? 0 : Math.round(Math.sin(t * 2) * 2); pn(WHITE, n2(L.x) - 5, n2(L.y) - 3 + wob, 10, 7); pn(GOLD, n2(L.x) - 1, n2(L.y) + wob, 2, 2); pn(LIGHTW, n2(L.x) - 5, n2(L.y) + 7, 10, 1); pn(GREY, n2(L.x) - 5, n2(L.y) - 3 + wob, 10, 1); }
    if (me.quarrelUntil > clock && R(1).alive) { const m = R(1); pn(PALE, n2(m.x) - 3, n2(m.y) - 26, 6, 2); pn(PALE, n2(m.x) - 1, n2(m.y) - 23, 2, 2); }   // a pale mark over Marl, for a little while
    if (me.entered) { const n = near(me.x, me.y, 46, alive()); if (n && me.verbs.includes('talk')) { pn(resHex(n), n2(n.x) - 3, n2(n.y) - 21, 6, 2); pn(PALE, n2(n.x) - 1, n2(n.y) - 24, 2, 2); } }   // a small tick, in their colour: you are close enough to talk
    if (me.entered && !me.lights && !me.sawHalo && clock - me.enterAt < 25 && R(0).alive) { const w = R(0), k = Math.round(Math.sin(clock * 3) + 1); for (let a = 0; a < 28; a++) { const an = a / 28 * 6.283; pn(k ? resHex(w) : PALE, n2(w.x) + Math.cos(an) * (18 + k * 2), n2(w.y) - 8 + Math.sin(an) * (12 + k), 2, 1); } }   // someone troubled, to find first
    if (me.entered && clock - me.enterAt < 3) { const k = ((clock - me.enterAt) % 1.5) / 1.5; for (let a = 0; a < 24; a++) { const an = a / 24 * 6.283, d = 10 + k * 14; pn(RESCOL[me.col], n2(me.x) + Math.cos(an) * d, n2(me.y) - 8 + Math.sin(an) * d * .6, 2, 1); } }   // find yourself: one slow ring, twice, then gone
    if (tide.glowAt && clock - tide.glowAt < 4 && !STILL) { const k = (clock - tide.glowAt) / 4; for (let n = 0; n < 4; n++) { const q = k - n * .16; if (q <= 0 || q > .84) continue; const rad = q * 330; for (let a = 0; a < 110; a++) { const an = a / 110 * 6.283; pn(n === 0 ? GOLD : n === 1 ? AMBER : n === 2 ? LIGHTW : GLOW, n2(LAMP.x) + Math.cos(an) * rad, n2(LAMP.y) + Math.sin(an) * rad * .38, 3, 1); } } }   // the glow rolls out over the whole bay
    if (me.pending || me.cd > clock) for (let a = 0; a < 14; a++) { const an = a / 14 * 6.283 + t, d = 13; pn(RESCOL[me.col], n2(me.x) + Math.cos(an) * d, n2(me.y) - 8 + Math.sin(an) * d * .6, 2, 2); }
  }


  // ---- labels, input, loop ----
  const who = $('who');
  let mouse = null;
  function label() {
    const rect = cv.getBoundingClientRect(), sc = rect.width / W; let r = null;
    let sh = mouse && me.entered ? near(mouse.x, mouse.y - 3, 9, strangers()) : null;   // hover over a stranger or an echo; whoever is nearer the pointer wins
    if (mouse) { r = near(mouse.x, mouse.y - 3, 9, alive()); if (r && sh && Math.hypot(r.x - mouse.x, r.y - mouse.y + 3) <= Math.hypot(sh.x - mouse.x, sh.y - mouse.y + 3)) sh = null; else if (sh) r = null; }
    if (!r && !sh && me.entered) r = near(me.x, me.y, 30, alive());
    namePlates(r); minePlate(); strangerPlates(rect, sc); emoPos(rect, sc);
    if (sh) { who.innerHTML = ''; const i = document.createElement('i'); i.textContent = sh.echo ? '◆ ECHO ' : '◆ STRANGER '; const nm = document.createElement('span'); nm.textContent = (sh.echo ? sh.name + ' · A REPLAYED WALK, NOT A PERSON' : sh.name + ' · CLICK TO HIDE').toUpperCase(); nm.style.color = RESCOL[sh.col]; who.append(i, nm); who.style.left = rect.left + sh.x * sc + 'px'; who.style.top = rect.top + (sh.y - 9) * sc + 'px'; who.style.display = 'block'; who.dataset.id = sh.key; return; }
    if (!r) { who.style.display = 'none'; return; }
    who.innerHTML = '<i>◆ AI</i> '; const nm = document.createElement('span'); nm.textContent = r.name.toUpperCase(); nm.style.color = resHex(r); who.append(nm); const dg = document.createElement('em'); dg.textContent = ' · ' + doing(r).toUpperCase(); dg.style.cssText = 'font-style:normal;opacity:.75'; who.append(dg); const kn = knotOf(r); who.title = kn ? kn.ids.map(id => R(id).name).join(', ') + ', ' + kn.doing + (kn.loose ? '' : '; their lantern floats over the water until dawn') + ' (invented talk by AI residents)' : r.name + ', ' + doing(r) + ' (AI resident)';
    who.style.left = rect.left + (r.x + (r.lx || 0)) * sc + 'px'; who.style.top = rect.top + (r.y - 9) * sc + 'px'; who.style.display = 'block'; who.dataset.id = r.id;
  }
  const plates = [0, 1, 2].map(() => { const d = document.createElement('div'); d.className = 'pl'; d.style.opacity = 0; $('names').appendChild(d); return d; });
  const mine = (() => { const d = document.createElement('div'); d.className = 'pl'; d.id = 'mine'; d.style.opacity = 0; $('names').appendChild(d); return d; })();
  const sPlates = Array.from({ length: 6 }, () => { const d = document.createElement('div'); d.className = 'pl sp'; d.style.opacity = 0; $('names').appendChild(d); return d; });
  function strangerPlates(rect, sc) {   // every echo says ECHO, every real stranger says STRANGER, on the plate and for screen readers
    const list = strangers().slice().sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y)).slice(0, 6);
    const taken = [...plates, mine].filter(d => +d.style.opacity > 0).map(d => ({ x: parseFloat(d.style.left), y: parseFloat(d.style.top), w: d.offsetWidth }));   // each plate claims its own slot: one that would sit on another steps up in whole steps
    sPlates.forEach((d, i) => { const s = list[i]; if (!s) { d.style.opacity = 0; return; } const txt = (s.echo ? 'ECHO · ' + s.name : s.name + ' · STRANGER').toUpperCase(); if (d.textContent !== txt) d.textContent = txt; d.setAttribute('aria-label', s.echo ? 'echo ' + s.name + ': a replayed walk, not a person' : 'stranger ' + s.name); d.style.color = RESCOL[s.col]; let px = rect.left + s.x * sc, py = rect.top + (s.y - 9) * sc; const w = d.offsetWidth; for (let n = 0; n < 8 && taken.some(o => Math.abs(o.x - px) < (o.w + w) / 2 + 3 && Math.abs(o.y - py) < 17); n++) py -= 17; taken.push({ x: px, y: py, w }); d.style.left = px + 'px'; d.style.top = py + 'px'; d.style.opacity = s.echo ? .85 : Math.min(.85, .15 + (performance.now() - s.born) / 1000); });
  }
  const emoBox = $('emo');   // click yourself: six small signs open around you; no key
  SIGN_TEXT.forEach((n, i) => { const b = document.createElement('button'), c = mkCanvas(7, 7), x = c.getContext('2d'), col = { W: WHITE, G: GOLD, C: CYAN, A: AMBER, P: PALE }; GLYPH[n].forEach((row, j) => [...row].forEach((ch, k) => { if (ch !== '.') { x.fillStyle = PAL[col[ch]]; x.fillRect(k, j, 1, 1); } })); b.setAttribute('aria-label', n); b.title = n; const an = -1.5708 + i / 6 * 6.283; b.style.left = Math.round(Math.cos(an) * 42) + 'px'; b.style.top = Math.round(Math.sin(an) * 42) + 'px'; b.appendChild(c); b.onclick = ev => { ev.stopPropagation(); doEmote(i + 1); }; emoBox.appendChild(b); });
  const emoLab = document.createElement('div'); emoLab.style.cssText = 'position:absolute;left:0;top:0;transform:translate(-50%,-50%);color:#ffd36b;white-space:nowrap;pointer-events:none;font-size:9px;text-shadow:0 0 3px #0b1020'; emoBox.appendChild(emoLab);   // the name of the sign under a finger or pointer
  SIGN_TEXT.forEach((n, i) => { const b = emoBox.children[i]; b.onpointerenter = b.onfocus = () => { emoLab.textContent = n.toUpperCase(); }; b.onpointerleave = b.onblur = () => { emoLab.textContent = ''; }; });
  function emoPos(rect, sc) {   // the six signs always stay on screen, even beside the edge or on a phone; on a small or touch screen they are big enough for a thumb
    const big = innerWidth <= 640 || (matchMedia && matchMedia('(pointer: coarse)').matches), R2 = big ? 56 : 42, sz = big ? 44 : 30, mg = R2 + sz / 2 + 4;
    SIGN_TEXT.forEach((n, i) => { const b = emoBox.children[i], an = -1.5708 + i / 6 * 6.283; b.style.width = b.style.height = sz + 'px'; b.style.margin = -sz / 2 + 'px 0 0 ' + -sz / 2 + 'px'; b.style.left = Math.round(Math.cos(an) * R2) + 'px'; b.style.top = Math.round(Math.sin(an) * R2) + 'px'; });
    emoBox.hidden = !(tide.ring && me.entered); if (!emoBox.hidden) { const cx = clamp(rect.left + me.x * sc, mg, Math.max(mg, innerWidth - mg)), cy = clamp(rect.top + (me.y - 7) * sc, mg, Math.max(mg, innerHeight - mg)); emoBox.style.left = cx + 'px'; emoBox.style.top = cy + 'px'; } }
  function minePlate() {   // your own name, over your own figure, in the colour you chose
    if (!me.entered) { mine.style.opacity = 0; return; }
    const rect = cv.getBoundingClientRect(), sc = rect.width / W;
    mine.textContent = me.name.toUpperCase(); mine.style.color = RESCOL[me.col]; mine.style.left = rect.left + me.x * sc + 'px'; mine.style.top = rect.top + (me.y - 9) * sc + 'px'; mine.style.opacity = 1;
  }
  function namePlates(hov) {   // the nearest three always wear their names, in their own colour, for anyone who cannot tell colours apart; they never overlap
    const rect = cv.getBoundingClientRect(), sc = rect.width / W, put = [];
    const list = me.entered ? alive().filter(r => r !== hov && Math.hypot(r.x - me.x, r.y - me.y) < 70).sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y)) : [];
    for (const r of list) { if (put.length >= 3) break; const px = rect.left + (r.x + (r.lx || 0)) * sc, py = rect.top + (r.y - 9) * sc; const w = r.name.length * 7 + 12; if (put.some(p => Math.abs(p.x - px) < (p.w + w) / 2 + 4 && Math.abs(p.y - py) < 12) || hov && Math.abs(rect.left + (hov.x + (hov.lx || 0)) * sc - px) < (hov.name.length * 7 + 12 + w) / 2 + 4 && Math.abs(rect.top + (hov.y - 9) * sc - py) < 12) continue; put.push({ r, x: px, y: py, w }); }
    plates.forEach((d, i) => { const p = put[i]; if (!p) { d.style.opacity = 0; return; } if (d.dataset.id !== String(p.r.id)) { d.dataset.id = p.r.id; d.textContent = p.r.name.toUpperCase(); d.style.color = resHex(p.r); } d.style.left = p.x + 'px'; d.style.top = p.y + 'px'; d.style.opacity = i === 0 ? 1 : .65; });   // the nearest at full strength, the next two softer
  }
  const toLogical = e => { const rect = cv.getBoundingClientRect(); return { x: (e.clientX - rect.left) / rect.width * W, y: (e.clientY - rect.top) / rect.height * H }; };
  cv.addEventListener('mousemove', e => { mouse = toLogical(e); });
  cv.addEventListener('mouseleave', () => { mouse = null; });
  function dive(i) {   // read-only: a past night, as it was written
    const n = world.nights[i], c = $('dive'); if (!n) { c.hidden = true; return; }
    c.hidden = false; c.innerHTML = '<h4></h4><p class="dim"></p><div></div><button>CLOSE</button>';
    c.querySelector('h4').textContent = 'NIGHT ' + n.n + ' · SETTLED, NOT ERASED';
    c.querySelector('p').textContent = n.kept + ' lamps in the water · ' + n.sunk + ' dark rings · invented, scripted AI residents';
    const d = c.querySelector('div'); for (const l of n.log.slice(-8)) { const p = document.createElement('p'); p.textContent = l.toLowerCase(); d.appendChild(p); }
    if (!n.log.length) d.textContent = 'a quiet night.';
    const mh = document.createElement('p'); mh.className = 'dim'; mh.textContent = world.mourned.length ? 'THE MOURNED (nobody ranked, nothing erased)' : 'NO ONE HAS FADED YET'; d.appendChild(mh);
    for (const m of world.mourned.slice(-6)) { const p = document.createElement('p'); p.textContent = `${m.name.toLowerCase()}, faded on night ${m.night}, left ${m.lamps} lamps`; d.appendChild(p); } c.querySelector('button').onclick = () => { c.hidden = true; };
  }
  cv.addEventListener('click', e => {
    if (!me.entered) return; const p = toLogical(e); if (p.y >= 174) { dive(Math.max(0, Math.floor((p.x - 2) / 2) + Math.max(0, world.nights.length - 150))); return; }
    if (Math.hypot(p.x - me.x, p.y - me.y + 4) < 7) { tide.ring = !tide.ring; return; }   // your own figure: six signs open around you
    tide.ring = false;
    const sg = near(p.x, p.y - 3, 9, strangers());
    if (sg) { if (sg.echo) hint('AN ECHO: A REPLAYED WALK, NOT A PERSON', 4); else if (tide.hideAsk && tide.hideAsk.key === sg.key && performance.now() < tide.hideAsk.until) { tide.muted.add(sg.key); tide.hideAsk = null; hint('HIDDEN FOR THIS VISIT', 4); } else { tide.hideAsk = { key: sg.key, until: performance.now() + 2500 }; hint('HIDE ' + sg.name.toUpperCase() + ' FOR THIS VISIT? TAP AGAIN', 2.5); } return; }   // hiding takes two deliberate taps
    const r = near(p.x, p.y - 3, 10, alive());
    if (r && Math.hypot(r.x - me.x, r.y - me.y) < 46) { if (me.verbs.includes('talk')) talkOpen(r); else giveLight(); return; }
    if (r) { me.goal = { r }; me.tx = null; return; }   // one tap: walk up, then talk (or give light while talk is still locked)
    me.goal = null; me.tx = clamp(p.x, 6, W - 6); me.ty = clamp(p.y, WATER + 6, H - 10);
  });
  addEventListener('keydown', e => {
    if (e.target && e.target.tagName === 'INPUT') return;
    if (e.repeat) return;   // holding a key must not drain shells or reopen talk
    KEYS[e.code] = true;
    if (!me.entered) return;
    if (e.code === 'Space') { e.preventDefault(); giveLight(); }
    else if (e.code === 'KeyE' && me.verbs.includes('talk')) { const r = near(me.x, me.y, 46, alive()); if (r) talkOpen(r); else hint('WALK UP TO SOMEONE FIRST', 3); }
    else if (e.code === 'KeyG' && me.verbs.includes('gift')) { const r = near(me.x, me.y, 46, alive()); if (Math.hypot(me.x - BASKET.x, me.y - BASKET.y) < 16) { takeShell(); return; } if (r) gift(r); else hint('WALK UP TO SOMEONE FIRST', 3); }
    else if (e.code === 'KeyM') setMute(!snd.muted);
    else if (e.code === 'Escape') { talkTo = null; renderTalk(); tide.ring = false; }
    if (/^Arrow/.test(e.code)) e.preventDefault();
  });
  // touch: three big buttons mirror SPACE, E and G; the light button dims while the lamp is cooling
  const press = code => { dispatchEvent(new KeyboardEvent('keydown', { code, key: code })); dispatchEvent(new KeyboardEvent('keyup', { code, key: code })); }, nearest = () => near(me.x, me.y, 46, alive());
  $('tg').onclick = () => press('Space'); $('tt').onclick = () => press('KeyE'); $('tf').onclick = () => press('KeyG');
  const touchSync = () => { $('tg').classList.toggle('cool', me.cd > clock); $('tt').hidden = !me.verbs.includes('talk'); $('tf').hidden = !me.verbs.includes('gift'); };
  addEventListener('keyup', e => { KEYS[e.code] = false; });
  addEventListener('blur', () => { for (const k in KEYS) KEYS[k] = false; });

  // ---- the door: a body, a name, a house. No account, no wallet; saved on this device only ----
  const KEY = 'heuristic.bay.v1';
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ name: me.name, col: me.col, house: me.house, shells: me.shells, lights: me.lights, verbs: me.verbs, trust: me.trust, given: me.given, names: Object.fromEntries(Object.keys({ ...me.trust, ...me.given }).map(k => [k, R(k).name])), moored: me.moored, home: me.home, sawQuarrel: me.sawQuarrel, mended: me.mended })); } catch {} }
  const cleanName = s => String(s).replace(/[^A-Za-z ]/g, '').trim().slice(0, 12) || 'Stranger';
  function enter(o) {
    // a saved record is only ever read through a whitelist: nothing in it can mint shells or invent memories
    const num = (v, lo, hi) => Math.min(hi, Math.max(lo, Math.floor(+v) || 0)), table = m => { const out = {}; if (m && typeof m === 'object') for (const k of Object.keys(m)) if (/^\d+$/.test(k) && +k < 40 && Number.isFinite(+m[k])) out[k] = Math.min(99, Math.max(0, +m[k])); return out; };
    me.name = cleanName(o.name); const old = ['boat', 'shell', 'heron', 'fish', 'crab', 'jelly', 'otter', 'moth'].indexOf(o.body), migrated = !Number.isInteger(o.col) && old >= 0;
    me.col = Number.isInteger(o.col) && o.col >= RESERVED && o.col < RESERVED + 12 ? o.col : RESERVED + Math.max(0, old); me.house = HKINDS.includes(o.house) ? o.house : 'boat';
    me.shells = o.shells == null ? 5 : num(o.shells, 0, 8); me.lights = num(o.lights, 0, 9999); me.trust = table(o.trust); me.given = table(o.given);
    if (o.names && typeof o.names === 'object') for (const k of Object.keys({ ...me.trust, ...me.given })) if (o.names[k] !== R(k).name) { delete me.trust[k]; delete me.given[k]; }   // a count only counts for the same person it was earned with me.sawQuarrel = !!o.sawQuarrel; me.mended = !!o.mended;
    me.verbs = ['light', 'talk', 'gift'].slice(0, Array.isArray(o.verbs) ? Math.max(1, Math.min(3, o.verbs.length)) : 1); me.moored = Number.isInteger(o.moored) && o.moored >= 0 && o.moored < 40 ? o.moored : undefined; me.entered = true;
    if (!(o.home && o.home.x >= 6 && o.home.x <= W - 6 && o.home.y >= WATER + 6 && o.home.y <= H - 10)) delete o.home;
    if (o.home) me.home = { x: o.home.x, y: o.home.y };
    if (!o.home) me.home = { x: 160 + (Math.random() * 40 - 20), y: 160 }; me.x = me.home.x; me.y = me.home.y - 8;
    me.trust = me.trust || {}; me.given = me.given || {}; me.letter = null;
    const top = Object.keys(me.trust).map(Number).filter(k => R(k) && R(k).alive).sort((a, b) => me.trust[b] - me.trust[a])[0];
    if (top != null && me.trust[top] > 0) { const r = R(top); me.letter = { from: top, x: me.home.x + 16, y: me.home.y - 8 }; r.tx = me.letter.x + 8; r.ty = me.letter.y + 4; r.wt = 20; }
    me.greet = null; me.stay = null; me.greeted = false; me.firstVisit = me.lights === 0; me.mooredAt = null; me.doorKnot = false; me.enterAt = clock; farRiseAt = me.lights === 0 && !STILL ? clock : null; me.welcome = me.lights > 0 ? [[3, 4], [6, 2], [9, 3]].map(([d, id]) => ({ at: clock + d, id })) : [];
    $('door').hidden = true; renderYou(); refreshCtl(); renderMorning(); save();
    if (migrated) say('THE BAY', 'there is one body for everyone now. your old body became this colour. your name, shells and lights are as you left them', true);
    if (!o.sawQuarrel) me.beatAt = clock + 6;
    hint(me.lights ? 'WELCOME BACK. WALK NEAR SOMEONE AND PRESS SPACE TO GIVE LIGHT' : 'WICK LOOKS TROUBLED. WALK TO HIM AND PRESS SPACE TO GIVE LIGHT', 12);
  }
  function buildDoor() {
    const bw = $('bodies'), hw = $('houses'); let col = RESERVED, house = 'boat';
    for (let k = RESERVED; k < RESERVED + 12; k++) { const c = document.createElement('canvas'); c.width = 11; c.height = 15; c.title = 'a colour no resident has'; c.dataset.k = k; c.getContext('2d').drawImage(bodyImg(RESCOL[k], 0, 1, false), 0, 0); c.onclick = () => { col = k; sync(); }; bw.appendChild(c); }   // only colours no resident wears are offered
    for (const k of HKINDS) { const b = document.createElement('button'); b.className = 'opt'; b.textContent = HOUSES[k].toUpperCase(); b.dataset.k = k; b.onclick = () => { house = k; sync(); }; hw.appendChild(b); }
    const sync = () => { const pv = $('pv').getContext('2d'); pv.clearRect(0, 0, 11, 15); pv.drawImage(bodyImg(RESCOL[col], 0, 1, false), 0, 0); for (const c of bw.children) c.classList.toggle('on', +c.dataset.k === col); for (const b of hw.children) b.classList.toggle('on', b.dataset.k === house); };
    sync(); $('nm').value = '';
    $('go').onclick = () => enter({ name: $('nm').value, col, house });
    $('nm').addEventListener('keydown', e => { if (e.key === 'Enter') $('go').click(); });
  }
  function load() {
    if (/fresh/.test(location.search)) return null;
    try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); return s && HKINDS.includes(s.house) ? s : null; } catch { return null; }
  }

  // ---- the council, as weather: live.json lines drift through the feed in gold ----
  let heard = null;
  function hearLive(j) {
    if (!j || !Array.isArray(j.lines)) return;
    if (heard == null) heard = j.round === (WEATHER && WEATHER.n) ? j.lines.length : Math.max(0, j.lines.length - 2);
    for (const l of j.lines.slice(heard)) if (l && l.who && l.text) say(String(l.who).toUpperCase().slice(0, 12), String(l.text).slice(0, 140), false);
    heard = j.lines.length;
  }
  async function poll() { for (const u of ['live.json', 'https://raw.githubusercontent.com/solanadev1/heuristic/main/live.json']) { try { const r = await fetch(u + '?t=' + Date.now(), { cache: 'no-store' }); if (r.ok) return hearLive(await r.json()); } catch {} } }
  if (location.protocol.startsWith('http')) { poll(); setInterval(poll, 15000); }

  let last = performance.now(), frames = 0;
  function frame(now) {
    const dt = Math.min(.1, (now - last) / 1000); last = now; step(dt); drawBayFrame(clock); label(); touchSync(); frames++; requestAnimationFrame(frame);
  }
  buildDoor(); setMute(snd.muted);
  for (let t = 0; t < 120; t += .25) step(.25);   // the bay was already alive before you came: lamps, rings, a night settled
  $('feed').innerHTML = ''; world.events.length = 0; renderMorning();
  const saved = load(); if (saved) enter(saved);
  requestAnimationFrame(frame);
  // the ? button wears a small pixel lamp (7 x 9, palette colours, one-pixel dark edge), drawn once and still; the dot sits on the same button
  const QM_ROWS = ['..DDD..', '.DGGGD.', 'DGWWGGD', 'DGGGGGD', 'DGGWGGD', '.DAAAD.', '.DDDDD.', '..D.D..', '...D...'];
  const qmGlyph = () => { const c = mkCanvas(7, 9), k = c.getContext('2d'), col = { D: PAL[NIGHT], G: PAL[GOLD], A: PAL[AMBER], W: PAL[WHITE] }; QM_ROWS.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '.') return; k.fillStyle = col[ch]; k.fillRect(i, j, 1, 1); })); return c; };
  try { $('qm').style.setProperty('--lamp', 'url(' + qmGlyph().toDataURL() + ')'); } catch {}
  $('qm').onclick = () => { const o = document.body.classList.toggle('open'); if (o) $('qm').classList.remove('new'); $('qm').setAttribute('aria-pressed', String(o)); $('qm').setAttribute('aria-expanded', String(o)); };
  cv.addEventListener('pointerdown', () => { if (document.body.classList.contains('open') && innerWidth <= 640) $('qm').click(); });   // on a phone, tapping the water puts the sheet away (a gesture, not a key)
  window.bay = { greeter, greeterPick, GREET, mistWelcome, mistGlow, mist, mistDawn, LAMP, mistCell, drawMist, mistField, mistPocket, mistThin, MIST_Y, MIST_H, preDawn, MIRRORS, save, shoreShadow, ringing, landRing, LAND, ringNear, toneOf, spillAt, lantUp, lantZ, lantSlot, carryLanterns, lanternAt, drawLanterns, LANT_UP, LANT_SLOTS, CARRY, QM_ROWS, qmGlyph, FAR_INK, phoneW, FAR_MARKS, farRising, FAR_RISE, setFarRise: v => { farRiseAt = v; }, glows, farGlow, farReflections, answerDelay, snd, bells, bellHz, farLightCol, dawnK, pc, FAR_EDGE, dimFar, farDimmed, farAns, farLit, farXY, farAnswer, FAR_LIFE, drawWater, makeKnot, knotOf, doing, spareName, tide, link, echoes, strangers, doEmote, warmBy, LAMP, GLYPH, SIGN_TEXT, drawEmote, drawSand, mykey, lampAt, flameImg, HOUSEART, BODY2, say, newCol, mouseAt: (x, y) => { mouse = { x, y }; }, tint, PAL, world, me, step, fast: s => { for (let t = 0; t < s; t += .25) step(.25); }, enter, giveLight, talkOpen, gift, total, R, RESCOL, RESERVED, BODY, labOf: hexToLab, dE, shade, bodyImg, drawFigure, HKINDS, drawBayFrame, motes, blooms, drawHouse, takeShell, BASKET, dive, snd, setMute, get clock() { return clock; }, get frames() { return frames; }, get talkTo() { return talkTo; }, get talkReply() { return talkReply; }, reveal, KEYS, canvas: cv };
})();
