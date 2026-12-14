// Play: one runner across three cities, with neighbours to meet, arcade games that pay, land to build on and a home to show off.
// Coins are play money that live in the game; the only thing on a chain is your devnet wallet address.
(async () => {
  const $ = id => document.getElementById(id);
  const frame = () => new Promise(r => requestAnimationFrame(() => setTimeout(r)));
  const pick = a => a[Math.random() * a.length | 0];
  const sol = v => v.toFixed(2) + ' COINS';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ZOOM = 2, SPEED = 74, REACH = 20, MAPW = 560, DS = MAPW / 248; // the map is drawn at 560px so it stays sharp when blown up; DS keeps its dots the same size

  // ---------- outfits: one colour makes a whole palette ----------
  const skin = g => ({ deep: shade(g, 0.1), coat: shade(g, 0.22), mid: shade(g, 0.34), hi: shade(g, 0.52), trim: '!' + g, eye: '!#ffffff', glow: g, ramp: [0.08, 0.15, 0.24, 0.36, 0.58, 0.9].map(k => shade(g, k)) });
  TEAM.you = { deep: '#05261a', coat: '#0b4a32', mid: '#11704b', hi: '#1aa56c', trim: '!#14f195', eye: '!#e4fff3', glow: '#14f195', ramp: ['#04211a', '#083a2a', '#0e5a40', '#158058', '#28c486', '#9effd0'] };
  const SKINS = [
    { id: 'crimson', name: 'CRIMSON', g: '#ff3b4f', price: 3 },
    { id: 'violet', name: 'VIOLET HEX', g: '#b8a8ff', price: 4 },
    { id: 'ice', name: 'ICE', g: '#7cd0ff', price: 5 },
    { id: 'shadow', name: 'SHADOW', g: '#8890b0', price: 6 },
    { id: 'gold', name: 'GOLDEN HOOD', g: '#ffd95a', price: 8 },
    { id: 'neon', name: 'NEON', g: '#ff4fd8', price: 10 },
  ];
  SKINS.forEach(s => TEAM[s.id] = skin(s.g));

  // ---------- tools: handy things you carry ----------
  const KIT = [
    { id: 'sneakers', name: 'SPEED SNEAKERS', price: 2, says: 'you walk a third faster' },
    { id: 'detector', name: 'COIN DETECTOR', price: 2.5, says: 'chests show up on your minimap' },
    { id: 'lockpick', name: 'LOCKPICK', price: 3, says: 'opens gold chests' },
    { id: 'lambo', name: 'LAMBO', price: 20, says: 'parks in the driveway of every place you own. pure flex' },
  ];
  // ---------- gear you wear: as many pieces as you like ----------
  const GEAR = [
    { id: 'headset', name: 'HEADSET', price: 1 },
    { id: 'phone', name: 'PHONE', price: 1 },
    { id: 'bag', name: 'DUFFEL BAG', price: 1.5 },
    { id: 'goggles', name: 'GOGGLES', price: 2 },
    { id: 'tablet', name: 'TABLET', price: 2 },
    { id: 'antenna', name: 'ANTENNA', price: 3 },
    { id: 'crown', name: 'CROWN', price: 15 },
  ];

  // ---------- what you can build: on your home and on any lot you buy ----------
  const TIERS = [
    { name: 'SHACK', price: 1, h: 14, w: 0.5, rent: 0.1, flex: 'a tin roof and a dream' },
    { name: 'HOUSE', price: 4, h: 26, w: 0.66, rent: 0.3, flex: 'two floors, lit windows' },
    { name: 'VILLA', price: 10, h: 30, w: 0.78, rent: 0.5, flex: 'wide, with a penthouse on top' },
    { name: 'TOWER', price: 25, h: 84, w: 0.56, rent: 0.8, flex: 'the skyline, with a spire' },
    { name: 'MANSION', price: 40, h: 34, w: 0.9, rent: 1.2, flex: 'gates, columns, the whole lot' },
  ];
  const PAINT = ['#262c3f', '#3a1c2a', '#163a2c', '#2a2350', '#4a3a1c', '#0c0e14', '#9ea3b8'];
  const DECO = [
    { id: 'lamp', name: 'STREET LAMPS', price: 1 },
    { id: 'garden', name: 'GARDEN', price: 1.5 },
    { id: 'sign', name: 'NEON NAME SIGN', price: 2 },
    { id: 'trim', name: 'GOLD TRIM', price: 3 },
    { id: 'fountain', name: 'FOUNTAIN', price: 4 },
    { id: 'beacon', name: 'SKY BEACON', price: 6 },
    { id: 'statue', name: 'GOLD STATUE OF YOU', price: 12 },
  ];

  const LOCALS = ['ROOK', 'LOWKEY', 'PALEHORSE', 'KITEFLY', 'D3CAY'];

  // ---------- three cities, three moods ----------
  const CITIES = [
    { id: 'neon', name: 'NEON BAY', vibe: 'rain, red and blue neon, the old town', shift: [480, 270], salt: 0, open: 0.75, rich: 1.3,
      tint: ['!#ff3b4f', '!#4da8ff'], glow: ['#ff2a48', '#2a78ff'], amb: [0.72, 0.72, 0.9], sky: 'rain',
      bases: [['#2b2133', '#33202c', '#262238'], ['#1e2a40', '#222c46', '#1b2736']],
      words: [['PAWN', 'ATM', 'BAR', 'CASH', 'LOANS'], ['24H', 'CAFE', 'HOTEL', 'NOODLE', 'DINER']],
      stalls: [['alley', 'SWAP', '!#ffd95a', '#c4364a'], ['honey', 'FREE VPN', '!#7cd0ff', '#3c86c9']],
      owners: ['R4VEN', 'NYXX', 'HEXLORD', 'BYTEWOLF', 'QUILL', 'VIPER_MAIN', 'COLDCASE', 'MOTHMAN', 'SABLE', 'GLASSJAW'] },
    { id: 'sun', name: 'SUNSET STRIP', vibe: 'warm dusk, embers, boardwalk arcades', shift: [260, 180], salt: 3, open: 0.6, rich: 1,
      tint: ['!#ff8a3a', '!#ff4fd8'], glow: ['#ff7a2a', '#ff3fc8'], amb: [1.0, 0.74, 0.62], sky: 'embers',
      bases: [['#3a2420', '#40281e', '#33221c'], ['#3a2036', '#2e1c34', '#40243a']],
      words: [['TACOS', 'MOTEL', 'SURF', 'JUICE', 'BBQ'], ['CLUB', 'PIER', 'DISCO', 'VINYL', 'ARCADE']],
      stalls: [['alley', 'TACOS', '!#ffb85a', '#c4602a'], ['honey', 'ARCADE', '!#ff7ae8', '#a03c8a']],
      owners: ['SOLSTICE', 'DUSTY', 'MIRAGE', 'HALCYON', 'TANLINES', 'BOARDWALK', 'EMBER', 'CORAL', 'VEGAZ', 'DRIFTER'] },
    { id: 'frost', name: 'FROST PEAK', vibe: 'snow, ice-blue glass, quiet money', shift: [700, 360], salt: 5, open: 0.85, rich: 0.7,
      tint: ['!#7cd0ff', '!#e8f4ff'], glow: ['#5ac8ff', '#dff0ff'], amb: [0.78, 0.9, 1.08], sky: 'snow',
      bases: [['#28323e', '#2c3644', '#24303a'], ['#2e3848', '#344050', '#2a3442']],
      words: [['SKI', 'LODGE', 'TEA', 'FURS', 'COCOA'], ['SPA', 'INN', 'RAMEN', 'VAULT', 'SAUNA']],
      stalls: [['alley', 'COCOA', '!#ffe0b0', '#8a5a3a'], ['honey', 'SKI RENT', '!#bfe6ff', '#3a6a9a']],
      owners: ['GLACIER', 'NORTHSTAR', 'WHITEOUT', 'ICEPICK', 'PERMAFROST', 'YETI', 'FLURRY', 'TUNDRA', 'AURORA', 'COLDSNAP'] },
  ];
  // ---------- every city has the same four stores, where the old landmarks stood ----------
  const STORES = [
    { key: 'shop', name: 'CORNER SHOP', col: '!#14f195', tint: '#0f8a5a', sells: ['tools', 'skins'] },
    { key: 'red', name: 'OUTFITTER', col: '!#ff4fd8', tint: '#a03c8a', sells: ['skins', 'gear'] },
    { key: 'blue', name: 'TOOL DEPOT', col: '!#ffd95a', tint: '#b9801a', sells: ['tools', 'gear'] },
    { key: 'mixer', name: 'MARKET', col: '!#7cd0ff', tint: '#3c86c9', market: true },
  ];
  // everything a store sells, so the market can trade any of it
  const ALL = [...KIT.map(t => ({ ...t, cat: 'tools' })), ...SKINS.map(s => ({ ...s, cat: 'skins' })), ...GEAR.map(g => ({ ...g, cat: 'gear' }))];
  const itemOf = id => ALL.find(i => i.id === id);
  // things players sell that are not store items: anything they can think of
  const ODD = [['CHEST MAP', 'pings the nearest chest'], ['HOUSE TOUR', 'a walk through a tower penthouse'], ['LUCKY COIN', 'does nothing. looks great'],
    ['SIGNED SCREENSHOT', 'of the first mansion ever built'], ['CODE CRACK TIPS', 'start with 0123, trust'], ['MYSTERY BOX', 'could be anything (it is a box)']];
  const JOBS = [['chests', n => `open ${n} chests`, 2, 4, 0.25], ['games', n => `play ${n} arcade games`, 2, 4, 0.2],
    ['pins', n => `crack the code ${n} time${n > 1 ? 's' : ''}`, 1, 2, 0.4]];
  const SPOT0 = structuredClone(SPOT);

  // ---------- a city, baked once the first time you go there ----------
  async function bake(c, progress) {
    for (const k in SPOT) delete SPOT[k];
    const [ax, ay] = c.shift;
    for (const [k, s] of Object.entries(SPOT0)) SPOT[k] = { c: [s.c[0] + ax, s.c[1] + ay], r: s.r, keep: [s.keep[0] + ax, s.keep[1] + ax, s.keep[2] + ay, s.keep[3] + ay] };
    [RED, BLUE] = c.tint; BASES = c.bases; WORDS = c.words; SALT = c.salt;
    init(1920, 1080, ZOOM); OX = 960; OY = 230; lights.length = 0;
    // the two stalls sit in the middle of a block's pavement, never on a road (the shift would otherwise slide them onto the street)
    const away = (c, o) => Math.hypot(c[0] - o[0], (c[1] - o[1]) * 2);
    for (const k of ['alley', 'honey']) {
      const s = SPOT[k], u = s.c[0] - OX, v = 2 * (s.c[1] - OY), x0 = (v + u) / 2, y0 = (v - u) / 2, fixed = ['vault', 'issuer', 'shop', k === 'honey' ? 'alley' : null].filter(Boolean).map(n => SPOT[n]?.c).filter(Boolean);
      let best = null;
      for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) {
        const x = Math.round((x0 - 60) / PITCH) * PITCH + 60 + i * PITCH, y = Math.round((y0 - 60) / PITCH) * PITCH + 60 + j * PITCH, c = [OX + x - y, OY + (x + y) / 2];
        if (fixed.some((f, n) => away(c, f) < (n === 3 ? 150 : 110))) continue;
        const d = Math.hypot(x - x0, y - y0);
        if (!best || d < best.d) best = { d, c };
      }
      s.c = best.c; s.keep = [s.c[0] - 46, s.c[0] + 50, s.c[1] - 46, s.c[1] + 30];
    }
    const houses = placeHouses(c);
    await progress(`laying ${c.name.toLowerCase()}`, 0.1);
    ground();
    await progress('raising blocks', 0.35);
    const parks = blocks(c.open), lots = pickLots(c, parks, houses);
    parks.filter(p => !lots.some(l => l.park === p)).forEach(park);
    lots.forEach(lotPad);
    street(false, { n: 1400, k0: -9, kn: 32, t0: -900, tn: 3000, lamps: false });
    issuer(); vault();
    for (const s of c.stalls) stall(...s);
    STORES.forEach(store);
    houses.forEach((h, n) => n && house(h));
    const solids = objs.filter(o => o.z <= 8 && o.dz > 8).map(o => [o.x, o.y, o.x + o.dx, o.y + o.dy]);
    await progress('lighting it up', 0.6);
    flush();
    for (let i = 0; i < 24; i++) { light(hash(i, 95) * 900, hash(i, 96) * H, 160, c.glow[0], 0.3, 0.7); light(1020 + hash(i, 97) * 900, hash(i, 98) * H, 160, c.glow[1], 0.3, 0.7); }
    plate(SPOT.vault.c[0], SPOT.vault.c[1] + 40, c.name + ' BANK', '#ffd95a');
    for (const s of STORES) plate(SPOT[s.key].c[0], SPOT[s.key].c[1] - 58, s.name, s.col.slice(1));
    await progress('developing the picture', 0.8);
    c.img = document.createElement('canvas');
    c.glows = lights.filter(L => L.r >= 16 && L.r <= 70).map(L => [L.sx, L.sy, L.r, L.c]);   // the street lamps and windows, switched on at dusk by the sky (round 9, pass 1)
    present(c.amb, null, c.img);
    c.map = document.createElement('canvas'); c.map.width = MAPW; c.map.height = MAPW * H / W | 0;
    c.map.getContext('2d').drawImage(c.img, 0, 0, c.map.width, c.map.height);
    Object.assign(c, { depth, solids, houses, spot: structuredClone(SPOT) });
    // price: bigger costs more, near a store costs more, richer cities cost more, the outskirts are cheap
    const doors = STORES.map(s => { const [x, y] = gx(...SPOT[s.key].c); return [x, y + 26]; });
    c.plots = lots.map((l, i) => {
      const door = [l.x + l.size / 2, l.y + l.size + 6], d = Math.min(...doors.map(([x, y]) => Math.hypot(x - door[0], y - door[1])));
      const close = Math.max(0, Math.min(1, 1 - d / 500));
      const price = Math.max(1, Math.round(3 * (l.size / 48) ** 2 * (1 + 1.5 * close) * c.rich * (l.prime ? 1.4 : 1) * 2) / 2);
      const size = l.prime ? 'PRIME' : l.size < 40 ? 'SMALL' : l.size < 56 ? 'MID' : 'BIG';
      return { key: `${c.id}:${i}`, n: i + 1, x: l.x, y: l.y, size: l.size, door, price, close, prime: l.prime, tag: size,
        label: `${size} · ${close > 0.6 ? 'DOWNTOWN' : close > 0.25 ? 'TOWN' : 'OUTSKIRTS'}` };
    });
    c.vaults = houses.slice(1).map((h, i) => restock({ owner: person(c.owners[i], 4 + Math.random() * 20, c.id), house: h, look: pick(SKINS).id, gear: Math.random() < 0.5 ? [pick(GEAR).id] : [] }));
  }

  // a store: a tiled plaza (except the corner shop, which sits in a block) with a striped stall on it
  function store(s) {
    const [x, y] = gx(...SPOT[s.key].c), r = 44;
    if (s.key !== 'shop') obj(x - r, y - r, 0, r * 2, r * 2, 1, () => box(x - r, y - r, 0, r * 2, r * 2, 1,
      (u, v) => u < 2 || v < 2 || u > r * 2 - 2 || v > r * 2 - 2 ? shade(s.tint, 0.7) : (u >> 3) + (v >> 3) & 1 ? '#2e3448' : '#283043'));
    stall(s.key, s.name, s.col, s.tint);
  }

  // spread the houses over whole blocks, away from the landmarks and from each other
  function placeHouses(c) {
    const spots = [], ax = c.shift[0] + 240, ay = c.shift[1] + 530;
    for (let i = -9; i < 22; i++) for (let j = -9; j < 22; j++) {
      const x = i * PITCH + ROAD + 10, y = j * PITCH + ROAD + 10, [sx, sy] = P(x + 26, y + 26, 0);
      if (sx < 110 || sx > W - 110 || sy < 150 || sy > H - 70) continue;
      if (Object.values(SPOT).some(s => Math.hypot(sx - s.c[0], (sy - s.c[1]) * 2) < s.r * 2 + 150)) continue;
      spots.push({ x, y, sx, sy, r: hash(i, j, 77 + c.salt) });
    }
    spots.sort((a, b) => a.r - b.r);
    const home = spots.reduce((a, b) => Math.hypot(b.sx - ax, b.sy - ay) < Math.hypot(a.sx - ax, a.sy - ay) ? b : a);
    const chosen = [home];
    for (const s of spots) if (chosen.length < c.owners.length + 1 && chosen.every(o => Math.hypot(s.sx - o.sx, (s.sy - o.sy) * 2) > 300)) chosen.push(s);
    chosen.forEach((s, n) => {
      s.mansion = n > 0 && hash(n, 79 + c.salt) < 0.35;
      s.h = s.mansion ? 36 + (hash(n, 78) * 8 | 0) : 26 + (hash(n, 78) * 14 | 0);
      s.door = [s.x + 26, s.y + 52 + 9];
      SPOT['house' + n] = { c: [s.sx, s.sy], r: 30, keep: [s.sx - 46, s.sx + 46, s.sy - 60, s.sy] };
    });
    // the shop sits a block or so from home, where you will find it on your first walk
    const gap = s => Math.min(...chosen.map(o => Math.hypot(s.sx - o.sx, (s.sy - o.sy) * 2)));
    const shop = spots.filter(s => gap(s) > 130).reduce((a, b) => Math.hypot(b.sx - home.sx, b.sy - home.sy) < Math.hypot(a.sx - home.sx, a.sy - home.sy) ? b : a);
    SPOT.shop = { c: [shop.sx, shop.sy], r: 30, keep: [shop.sx - 30, shop.sx + 30, shop.sy - 50, shop.sy] };
    return chosen;
  }

  // the prime lot downtown, plus up to seven empty blocks spread over town, become lots for sale; the rest stay parks
  const parkOk = ([x, y, size]) => {
    const [sx, sy] = P(x + size / 2, y + size / 2, 0);
    return sx > 110 && sx < W - 110 && sy > 150 && sy < H - 70 && !Object.values(SPOT).some(s => Math.hypot(sx - s.c[0], (sy - s.c[1]) * 2) < s.r * 2 + 70);
  };
  function pickLots(c, parks, houses) {
    const h = houses[0], lots = [{ x: h.x - 4, y: h.y - 4, size: 60, prime: true }], r = p => hash(p[0], p[1], 81 + c.salt);
    for (const p of parks.filter(parkOk).sort((a, b) => r(a) - r(b))) {
      if (lots.length >= 8) break;
      if (lots.some(l => Math.hypot(l.x - p[0], l.y - p[1]) < 150)) continue;
      const size = [28, 44, 64][hash(p[0], p[1], 82 + c.salt) * 3 | 0], off = (p[2] - size) / 2;
      lots.push({ x: p[0] + off, y: p[1] + off, size, park: p });
    }
    return lots;
  }
  function lotPad({ x, y, size }) {
    obj(x, y, 0, size, size, 1, () => box(x, y, 0, size, size, 1, (u, v) => u < 2 || v < 2 || u > size - 2 || v > size - 2 ? '#4a3a22' : hash(u / 4 | 0, v / 4 | 0, 7) > 0.5 ? '#2a2018' : '#241c15'));
  }

  // an empty block becomes a little park: a lawn, a cross of paths, a few trees, and in one park of five a lamp
  function park([x, y, size], n) {
    if (!parkOk([x, y, size]) && !(() => { const [sx, sy] = P(x + size / 2, y + size / 2, 0); return sx > -60 && sx < W + 60 && sy > -60 && sy < H + 60 && !Object.values(SPOT).some(s => Math.hypot(sx - s.c[0], (sy - s.c[1]) * 2) < s.r * 2 + 70); })()) return;
    const mid = size / 2;
    obj(x, y, 0, size, size, 1, () => box(x, y, 0, size, size, 1, (u, v) =>
      Math.abs(u - mid) < 3 || Math.abs(v - mid) < 3 ? '#2a3045' : u < 2 || v < 2 || u > size - 2 || v > size - 2 ? '#1d3a2c' : hash(u / 5 | 0, v / 5 | 0, n) > 0.5 ? '#12261d' : '#152b21'));
    for (let k = 0; k < 4; k++) {
      if (hash(n, k, 62) < 0.8) continue;
      const tx = x + (k % 2 ? size * 0.72 : size * 0.12) + hash(n, k, 63) * 6, ty = y + (k < 2 ? size * 0.12 : size * 0.72) + hash(n, k, 64) * 6, t = 14 + hash(n, k, 65) * 10;
      obj(tx, ty, 0, 10, 10, t + 10, () => {
        box(tx + 4, ty + 4, 0, 2, 2, t, '#3a2a22');
        box(tx, ty, t - 2, 10, 10, 10, (u, v) => hash(u / 2 | 0, v / 2 | 0, k) > 0.6 ? '#2f6a48' : '#1f4e36', (u, v) => v > 7 ? '#2a5c40' : '#1a4230', '#143626');
      });
    }
    // tucked into a lawn corner, well off the paths
    if (hash(n, 66) < 0.2) {
      const lx = x + size - 5, ly = y + 3;
      obj(lx, ly, 0, 2, 2, 20, () => { box(lx, ly, 0, 2, 2, 17, '#3d4458'); box(lx - 1, ly - 1, 17, 4, 4, 1, '#59617c'); box(lx - 1, ly - 1, 18, 4, 4, 2, '!#ffe7b0'); });
      const [px, py] = P(lx, ly, 18); light(px, py, 46, '#ffd9a0', 0.5);
    }
  }

  // a vault owner's house; about a third are mansions: cream walls, lit windows, columns and a lambo out the side
  function house(s) {
    const { x, y, h, mansion: m } = s, trim = '!#ffd95a', wallC = m ? '#cfc2a4' : '#2b3144', rib = m ? '#efe6d0' : '#59617c';
    obj(x - 4, y - 4, 0, 60, 60, h + 10, () => {
      box(x - 4, y - 4, 0, 60, 60, 3, m ? '#3c4a30' : '#3a4157');
      const wall = k => (u, v) => {
        if (v > h - 4) return shade(trim, 0.8);
        if (mod(u, 13) < 2) return shade(rib, k);
        if (m && mod(u, 13) > 4 && mod(u, 13) < 10 && mod(v, 11) > 3 && mod(v, 11) < 9) return hash(u / 13 | 0, v / 11 | 0, x) > 0.3 ? '!#ffcf70' : '#14141c';
        return shade(wallC, k);
      };
      box(x, y, 3, 52, 52, h, (u, v) => u < 2 || v < 2 || u > 49 || v > 49 ? shade(trim, 0.7) : m ? '#e8dcc0' : '#262c3f', (u, v) => {
        const d = Math.hypot(u - 26, v - 11);
        if (d < 10) return d > 8 ? trim : Math.abs(u - 26) < 1 || Math.abs(v - 11) < 1 ? '#fff0b0' : '#05060a';
        return wall(1)(u, v);
      }, wall(0.65));
      if (m) {
        for (const cx of [x + 4, x + 12, x + 38, x + 46]) box(cx, y + 52, 3, 2, 2, h - 2, '#f4ecd8', '#e0d4b8', '#c8bc9c');
        box(x + 2, y + 51, h + 1, 48, 5, 2, trim, shade(trim, 0.85), shade(trim, 0.6));
        box(x + 10, y + 10, h + 3, 32, 32, 4, '#e8dcc0', (u, v) => v > 1 ? trim : '#cfc2a4', '#b0a488');
      } else box(x + 14, y + 14, h + 3, 24, 24, 6, '#3a4157', (u, v) => v > 2 && v < 4 ? trim : '#2b3144', '#1c2130');
    });
    const [sx, sy] = P(x + 26, y + 52, 14);
    light(sx, sy, m ? 80 : 60, '#ffc04a', 0.8);
  }

  // ---------- people and their money ----------
  const people = {};
  const person = (name, wallet, city) => (people[name] = { name, wallet, stake: 0, city });
  // a resident's savings, so their net worth is not all house
  function restock(v) { v.owner.stake = Math.round(6 + Math.random() ** 2 * 70); return v; }
  LOCALS.forEach(n => person(n, 20 + Math.random() * 60));

  // ---------- page ----------
  await Promise.race([Promise.all(['8px', '700 8px'].map(f => document.fonts.load(`${f} Silkscreen`))).catch(() => {}), new Promise(r => setTimeout(r, 3000))]);
  const stage = $('stage'), world = $('world');
  const progress = async (msg, f) => { $('loading-text').textContent = msg; $('loading-bar').value = f; await frame(); };
  const NEON = CITIES[0];
  await bake(NEON, progress);
  const base = { W, H, SC, OX, OY, depth };
  world.style.width = W * ZOOM + 'px'; world.style.height = H * ZOOM + 'px';
  const pix = $('pix'); pix.width = W; pix.height = H;
  const paint = pix.getContext('2d'), rgba = new ImageData(W, H);

  // ---------- you ----------
  const me = Object.assign(person('YOU', 5), {
    tag: 'YOU', x: 0, y: 0, up: false, moving: false,
    xp: 0, kit: new Set(), skins: new Set(), gear: new Set(), wear: new Set(), look: 'you', seen: new Set(['neon']), lots: {}, homeKey: null, ping: null,
    listings: [], posted: [], jobs: [], extras: [],
    friends: new Set(), stamps: new Set(), nights: [], crew: null, stats: { pins: 0, games: 0, best: 0, chests: 0, sold: 0 },
  });
  const has = id => me.kit.has(id);
  const bag = cat => ({ tools: me.kit, skins: me.skins, gear: me.gear })[cat];
  const need = n => 25 * n * (n - 1), levelOf = xp => Math.floor((1 + Math.sqrt(1 + 4 * xp / 25)) / 2), lvl = () => levelOf(me.xp);
  // land goes up every day since launch, downtown fastest (5%/day vs 1%), so whoever buys early in a good spot wins
  const GENESIS = Date.UTC(2026, 11, 1), DOWN = 0.2;
  const rise = p => 1 + Math.max(0, (Date.now() - GENESIS) / 864e5) * (0.01 + 0.04 * (p.close || 0));
  const ask = p => Math.round(p.price * rise(p) * 2) / 2;
  const plotAt = key => cityOf(key)?.plots.find(p => p.key === key);
  const landOf = l => { const p = l.key && plotAt(l.key); return p ? ask(p) : l.price; };
  const lotValue = l => landOf(l) - (l.owe || 0) + TIERS.slice(0, l.tier + 1).reduce((a, t) => a + t.price, 0) + (l.trade && TRADES[l.trade] ? TRADES[l.trade].price : 0) + (l.deco || []).reduce((a, id) => a + DECO.find(d => d.id === id).price, 0);
  // a building pays its rent, and every decor piece on the lot adds 10% on top
  // round 8, THE ALLOTMENT: an empty lot can take a trade instead of a house. all play coins, all capped.
  const TRADES = {
    farm: { name: 'FARM', price: 6, rent: 0.5, flex: 'crops in three stages. a workshop next door buys the harvest (+25%)' },
    workshop: { name: 'WORKSHOP', price: 9, rent: 0.7, flex: 'smoke and sparks. a farm next door supplies it (+25%)' },
    orchard: { name: 'ORCHARD', price: 3, rent: 0.1, flex: 'lanterns in the trees. every lot near it earns +10% (up to +30%)' },
  };
  const NEAR = 230, CARE_MS = 6e5, TEND_MS = 18e4, BONUS_CAP = 60;
  const sparkling = st => st.burst != null && clock - st.burst < 1.4 && !calm;
  const chipLabel = st => `YOUR ${nameOf(st)}${ready(st) ? ' · READY TO TEND' : ''}`;
  const ready = l => !!l.trade && Date.now() - (l.tend || 0) >= TEND_MS;
  const nameOf = l => l.trade && TRADES[l.trade] ? TRADES[l.trade].name : l.tier < 0 ? 'EMPTY' : TIERS[l.tier].name;
  // lots of yours in the same city and close by (world units)
  const neighbours = l => { const a = l.key && plotAt(l.key); return !a ? [] : Object.values(me.lots).filter(o => o !== l && o.key && o.key.split(':')[0] === l.key.split(':')[0] && (b => b && Math.hypot(a.x - b.x, a.y - b.y) < NEAR)(plotAt(o.key))); };
  const tended = l => !!l.tend && Date.now() - l.tend < CARE_MS;
  // what raises a lot's rent, in percent: next-door trades, orchards close by, a tended lot. capped at +60%.
  const bonusOf = l => {
    const ns = neighbours(l), has = k => ns.some(o => o.trade === k);
    const nb = (l.trade === 'farm' && has('workshop') ? 25 : 0) + (l.trade === 'workshop' && has('farm') ? 25 : 0) + Math.min(30, 10 * ns.filter(o => o.trade === 'orchard').length);
    const care = tended(l) ? 20 : 0;
    return { nb, care, total: Math.min(BONUS_CAP, nb + care) };
  };
  const baseRent = l => l.trade && TRADES[l.trade] ? TRADES[l.trade].rent : (TIERS[l.tier]?.rent || 0);
  const rentOf = l => baseRent(l) * (1 + 0.1 * (l.deco || []).length) * (1 + bonusOf(l).total / 100);
  const landValue = () => Object.values(me.lots).reduce((a, l) => a + lotValue(l), 0);
  const worth = () => me.wallet + me.stake + landValue();
  const homeOf = () => me.homeKey && me.lots[me.homeKey];
  const cityOf = key => CITIES.find(c => key.startsWith(c.id + ':'));
  const homeTier = () => !homeOf() ? 'NO HOME' : TIERS[homeOf().tier]?.name || 'EMPTY LOT';

  // ---------- saving: your progress stays in this browser ----------
  const SAVE = 'heuristic-save-2', OLD = 'heuristic-save-1', UI = 'heuristic-ui-1', fresh = /fresh/.test(location.search);
  // saved lanterns are shown to the visitor, so a stored list is trusted for nothing: only 'city:hour' keys, newest 60
  const cleanNights = a => Array.isArray(a) ? a.filter(k => typeof k === 'string' && /^[a-z]{2,12}:\d{1,8}$/.test(k)).slice(-60) : [];
  function common(s) {
    Object.assign(me, { xp: s.xp, tag: s.tag, look: s.look });
    Object.assign(me.stats, s.stats);
    me.kit = new Set(s.kit); me.skins = new Set(s.skins); me.seen = new Set(s.seen);
    me.stamps = new Set(s.stamps || []); me.nights = cleanNights(s.nights); me.crew = s.crew && typeof s.crew.name === 'string' ? { name: String(s.crew.name).slice(0, 14), col: String(s.crew.col || '#ffd95a') } : null;
    me.gift = s.gift || null; me.guided = !!s.guided; me.gear = new Set(s.gear || []); me.wear = new Set(s.wear || []); me.friends = new Set(s.friends || []);
    if (!TEAM[me.look]) me.look = 'you';
  }
  // saved lots come back from the browser, so a trade is only kept if it is a real one on an empty lot
  function cleanLot(l, k) { l.key = k; if (l.trade && (!TRADES[l.trade] || l.tier >= 0)) delete l.trade; l.tend = +l.tend || 0; delete l.burst; return l; }
  function load() {
    if (fresh) return false;
    try {
      const s = JSON.parse(localStorage.getItem(SAVE));
      if (!s) return migrate();
      common(s);
      Object.assign(me, { wallet: s.wallet, stake: s.stake, lots: s.lots || {}, homeKey: s.homeKey || null,
        listings: s.listings || [], posted: s.posted || [], jobs: s.jobs || [], extras: s.extras || [] });
      for (const k in me.lots) cleanLot(me.lots[k], k);
      return true;
    } catch { return false; }
  }
  // homes used to be free: the old save gets its land, home builds and vault back as coins
  function migrate() {
    const s = JSON.parse(localStorage.getItem(OLD));
    if (!s) return false;
    common(s);
    const cost = (a, b) => TIERS.slice(a, b + 1).reduce((n, t) => n + t.price, 0);
    me.migrated = s.stake + Object.values(s.lots || {}).reduce((a, l) => a + l.price + cost(0, l.tier), 0) + cost(2, s.home.tier) + s.home.deco.reduce((a, id) => a + DECO.find(d => d.id === id).price, 0);
    me.wallet = s.wallet + me.migrated;
    return true;
  }
  function save() {
    if (fresh) return;
    const { wallet, stake, xp, tag, look, lots, homeKey, stats, listings, posted, jobs, extras } = me;
    localStorage.setItem(SAVE, JSON.stringify({ wallet, stake, xp, tag, look, lots, homeKey, stats, listings, posted, jobs, extras,
      gift: me.gift, guided: me.guided, friends: [...me.friends], stamps: [...me.stamps], nights: me.nights, crew: me.crew, kit: [...me.kit], skins: [...me.skins], gear: [...me.gear], wear: [...me.wear], seen: [...me.seen] }));
  }
  const loaded = load();

  // ---------- the wallet: a real solana devnet keypair, made in this browser at sign-up ----------
  // the secret key is sealed with your passphrase (PBKDF2 → AES-GCM) and never leaves the device; the game only reads the address
  const WALLET = 'heuristic-wallet-1', B58 = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  let acct = null, secret = '';
  if (!fresh) try { acct = JSON.parse(localStorage.getItem(WALLET)); } catch {}
  const b58 = bytes => {
    let n = 0n, s = '';
    for (const b of bytes) n = n * 256n + BigInt(b);
    for (; n > 0n; n /= 58n) s = B58[Number(n % 58n)] + s;
    for (const b of bytes) { if (b) break; s = '1' + s; }
    return s;
  };
  const b64 = u => btoa(String.fromCharCode(...u)), unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const short = a => a.slice(0, 4) + '…' + a.slice(-4);
  async function sealKey(pass, salt) {
    const raw = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 310000, hash: 'SHA-256' }, raw, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function makeWallet(pass) {
    const kp = await crypto.subtle.generateKey({ name: 'Ed25519' }, true, ['sign', 'verify']);
    const pub = new Uint8Array(await crypto.subtle.exportKey('raw', kp.publicKey));
    const pk8 = new Uint8Array(await crypto.subtle.exportKey('pkcs8', kp.privateKey)), seed = pk8.slice(-32);
    pk8.fill(0);
    const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await sealKey(pass, salt), seed));
    seed.fill(0);
    return { address: b58(pub), pub: b64(pub), salt: b64(salt), iv: b64(iv), ct: b64(ct) };
  }
  // the 64-byte secret wallets import (seed then public key), shown only while the profile is open
  async function revealKey(pass) {
    const seed = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(acct.iv) }, await sealKey(pass, unb64(acct.salt)), unb64(acct.ct)));
    const full = new Uint8Array(64);
    full.set(seed); full.set(unb64(acct.pub), 32); seed.fill(0);
    const s = b58(full); full.fill(0);
    return s;
  }
  setInterval(save, 5000); addEventListener('beforeunload', save);

  // ---------- the city you are in ----------
  let city = null, busy = false, cam = null, dirty = [0, 0, 0, 0];
  function show(c) {
    city = c;
    for (const k in SPOT) delete SPOT[k];
    Object.assign(SPOT, structuredClone(c.spot));
    base.depth = c.depth;
    world.querySelector('canvas.back')?.remove();
    c.img.className = 'back'; world.prepend(c.img);
    me.seen.add(c.id);
    $('city').textContent = $('mapname').textContent = c.name;
    refreshSolids();
    if (!c.beacon) placeBeacon(c);
    if (!c.quarter) placeQuarter(c);
    if (!c.chests) { c.chests = []; for (let i = 0; i < 6; i++) spawnChest(); }
    cam = null; dirty = [0, 0, W, H];
  }
  // what you built stops you walking through it
  function refreshSolids() {
    const lots = city.plots.map(p => [p, me.lots[p.key]]);
    city.live = lots.filter(([, st]) => st && TIERS[st.tier]).map(([g, st]) => {
      const w = Math.round(g.size * TIERS[st.tier].w), x = g.x + (g.size - w >> 1), y = g.y + (g.size - w >> 1);
      return [x, y, x + w, y + w];
    });
  }
  // the council's beacon (round 2): one spire per city, set close to where you step off the train, on open ground
  function placeBeacon(c) {
    const [kx, ky] = gx(...SPOT.shop.c), sx0 = kx, sy0 = ky + 34, clear = [];
    for (let r = 56; r <= 120 && !c.beacon; r += 8) for (let a = 0; a < 12 && !c.beacon; a++) {
      const x = sx0 + Math.cos(a * 0.5236) * r, y = sy0 + Math.sin(a * 0.5236) * r;
      let ok = true;
      for (let j = -12; j <= 12 && ok; j += 6) for (let i = -12; i <= 12 && ok; i += 6) if (blocked(x + i, y + j)) ok = false;
      if (ok && c.vaults.every(v => Math.hypot(v.house.door[0] - x, v.house.door[1] - y) > 34) && c.plots.every(p => Math.hypot(p.door[0] - x, p.door[1] - y) > 40) && STORES.every(s => Math.hypot(door(s)[0] - x, door(s)[1] - y) > 64)) c.beacon = [Math.round(x), Math.round(y)];
    }
    if (!c.beacon) c.beacon = [Math.round(sx0 + 44), Math.round(sy0)];
    c.solids.push([c.beacon[0] - 5, c.beacon[1] - 5, c.beacon[0] + 5, c.beacon[1] + 5]);
  }

  // ---------- the Quarter (round 3, the direction): a community district beside the train ----------
  // a plaza with a stage, a banner for every crew, and a glow that fills while people stand at the stage.
  // the crowd is AI residents (there is no server yet). walk in and your passport gets this city's stamp.
  const CREWS = [['LANTERN GUILD', '#ffd95a'], ['PIXEL UNION', '#14f195'], ['NIGHT OWLS', '#c070ff']];
  const BANNERS = ['#ff3b4f', '#ff8a3a', '#ffd95a', '#14f195', '#4da8ff', '#c070ff'];
  const EVENTS = ['STAGE SET', 'QUIZ NIGHT', 'MARKET NIGHT'];
  const QLINES = {
    'STAGE SET': ['this set is so good', 'the stage lights are on', 'encore, encore', 'front row, no pushing'],
    'QUIZ NIGHT': ['question one: which city has the snow', 'i know this one', 'team lantern guild is winning', 'quiet, here comes the next question'],
    'MARKET NIGHT': ['the lanterns make the market', 'play coins only, nothing real here', 'trade a hello for a hello', 'best stalls are on the left'],
  };
  // the hour of day, kept calm: 0 in daylight, 1 deep at night, easing through dusk (17 to 19) and dawn (5 to 7)
  let hourSet = null; const hourNow = () => hourSet != null ? hourSet : new Date().getHours() + new Date().getMinutes() / 60;
  const nightness = (h = hourNow()) => h >= 19 || h < 5 ? 1 : h >= 17 ? (h - 17) / 2 : h < 7 ? 1 - (h - 5) / 2 : 0;
  const hourWord = () => { const n = nightness(), h = Math.floor(hourNow()); return n >= 1 ? 'NIGHT' : n <= 0 ? 'DAY' : h >= 12 ? 'DUSK' : 'DAWN'; };
  const eventNow = () => EVENTS[Math.floor(Date.now() / 36e5) % 3];
  // ---------- the curtain call (round 6): every hour the event ends, and the plaza says so ----------
  // in the last minute of each hour the stage light eases from the event colour to warm white, the banner lamps dim in a ripple
  // outward from the stage, the AI residents gather and face it, the host says thanks, the stage curtains close (and open on the
  // next hour), and lanterns rise. if you are near the stage you get an I WAS THERE lantern in your passport: no coins, no rank.
  // skew only moves the clock for the browser test.
  let skew = 0, here = '', lateSaid = '';
  // reduced motion (pass 5): with prefers-reduced-motion the light changes in steps, curtains swap, lanterns hang still. residents still walk.
  let calm = false; try { calm = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  // tests: 0 means 'the normal clock', but never inside the real last minute of the hour, so a run at 59 minutes is not thrown by a real finale
  const baseSkew = () => { const r = Date.now() % 36e5; return r > 36e5 - 120000 || r < 30000 ? 1800000 - r : 0; };
  const FIN = 60000, ease = f => f * f * (3 - 2 * f), clamp01 = v => Math.max(0, Math.min(1, v));
  const finaleF = (t = Date.now() + skew) => { const r = 36e5 - t % 36e5; return r <= FIN ? 1 - r / FIN : -1; };
  const hexMix = (a, b, k) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const u = p(a), v = p(b); return '#' + u.map((x, i) => Math.round(x + (v[i] - x) * k).toString(16).padStart(2, '0')).join(''); };
  const HOPEN = 4000, OPENSAY = 9000;
  // the handover (pass 2): when the hour turns, the warm light eases back to the new event's colour over four seconds
  const lampNow = (t = Date.now() + skew) => { const c = ['#ff4fd8', '#7cd0ff', '#ffd95a'][EVENTS.indexOf(eventNow())], f = finaleF(t); if (calm) return f >= 0.4 ? '#ffe9c8' : t % 36e5 < 1500 ? '#ffe9c8' : c; return f >= 0 ? hexMix(c, '#ffe9c8', ease(clamp01(f * 1.4))) : t % 36e5 < HOPEN ? hexMix('#ffe9c8', c, ease(clamp01((t % 36e5) / HOPEN))) : c; };
  // curtains: 0 open, 1 shut. they close in the last 40% of the finale and open again over the first 15 seconds of the next hour
  const curtainC = (t = Date.now() + skew) => { const f = finaleF(t); if (calm) return f >= 0.75 ? 1 : f < 0 && t % 36e5 < 4000 ? 1 : 0; return f >= 0 ? ease(clamp01((f - 0.55) / 0.4)) : t % 36e5 < 15000 ? 1 - ease(clamp01((t % 36e5) / 15000)) : 0; };
  // pass 3: a quiet cue. the panel says when the curtain call is, and the host says so once, three minutes out
  const callIn = (t = Date.now() + skew) => finaleF(t) >= 0 ? 0 : Math.ceil((36e5 - FIN - t % 36e5) / 6e4);
  let soonSaid = '';
  // pass 9: the host waves through the whole finale, and for a few seconds after the thanks the crowd claps along (a hop). off with reduced motion.
  const applause = () => { const f = finaleF(); return !calm && f >= 0.12 && f <= 0.3; };
  const evLabel = () => finaleF() >= 0 ? 'CURTAIN CALL' : eventNow();
  const FAREWELL = ['thank you all', 'same time next hour', 'what a night', 'see you at the next one'];
  const hourKey = () => city.id + ':' + Math.floor((Date.now() + skew) / 36e5);
  const GATHER = [[-30, -14], [-15, -12], [0, -14], [15, -12], [30, -14]];
  // the keepsake shelf (pass 7): each I WAS THERE lantern is drawn in the colour of the night it came from, above that city's stamp,
  // with the hour under it. newest first. no rank and nothing to spend.
  const nightShelf = () => me.nights.slice(-8).reverse().map(k => { const [cid, h] = k.split(':'), c = CITIES.find(x => x.id === cid), hr = Number(h), col = ['#ff4fd8', '#7cd0ff', '#ffd95a'][hr % 3];
    if (!c || !isFinite(hr)) return ''; return `<div class="nlan" data-night="${esc(k)}" style="text-align:center;width:54px"><i style="display:block;margin:0 auto 3px;width:12px;height:16px;background:${col};box-shadow:0 0 8px ${col}99;border-top:3px solid #b98a2a"></i><img alt="" src="${stampPic(c, true)}" style="width:32px;height:32px;image-rendering:pixelated"><div class="dim" style="font-size:9px">${esc(c.name.split(' ')[0])} ${String(new Date(hr * 36e5).getHours()).padStart(2, '0')}:00</div></div>`; }).join('');
  // the farewell lanterns: one per resident, plus yours if you were there. they start rising at staggered moments and fade as they climb.
  // pass 4 (GRAIN): the lanterns are pixel craft. whole pixels on the grid, a fixed 3-shade ramp that steps down as they climb
  // (no alpha fade on the body), and a 2-step checker dither for the glow pool instead of a smooth blend.
  const LANTERN_RAMP = ['#fff0b8', '#ffc470', '#b98a2a'];
  function drawFarewell(x, y) {
    const f = finaleF(); if (f < 0.3) return;
    const mine = me.nights.includes(hourKey()), n = 5 + (mine ? 1 : 0);
    for (let i = 0; i < n; i++) {
      const age = calm ? 0.3 : clamp01((f - 0.3 - i * 0.07) / 0.55); if (age <= 0 || age >= 1) continue;
      const ox = (i < 5 ? GATHER[i][0] : me.x - x) + (calm ? 0 : Math.round(Math.sin(clock * 0.8 + i * 2) * 4 / 2) * 2), [qx, qy] = P(x + ox, y - 14, 12 + age * 90), px = Math.round(qx), py = Math.round(qy);
      const body = i === 5 && age < 0.6 ? LANTERN_RAMP[0] : LANTERN_RAMP[age < 0.45 ? 1 : 2];
      for (let j = -4; j <= 4; j++) for (let k = -4; k <= 4; k++) { const d = Math.abs(j) + Math.abs(k); if (d > 1 && d <= 4 && (j + k & 1) === 0 && age < 0.8) blend(px + k, py + j, '#ffd9a0', d <= 2 ? 0.22 : 0.12); }
      for (let j = -1; j <= 1; j++) for (let k = -1; k <= 0; k++) put(px + k, py + j, body);
      put(px - 1, py - 2, LANTERN_RAMP[2]); put(px, py - 2, LANTERN_RAMP[2]);
      qstat.farewell++;
    }
  }
  const QOFF = [[-40, -6], [-20, 6], [0, -2], [22, 8], [42, -4]];
  function placeQuarter(c) {
    const [kx, ky] = gx(...SPOT.shop.c), sx0 = kx, sy0 = ky + 34, far = (x, y, ps, d) => ps.every(p => Math.hypot(p[0] - x, p[1] - y) > d);
    const clear = (x, y) => { for (let j = -50; j <= 50; j += 17) for (let i = -70; i <= 70; i += 14) if (blocked(x + i, y + j)) return false; return true; };
    for (let r = 70; r <= 240 && !c.quarter; r += 10) for (let a = 0; a < 20 && !c.quarter; a++) {
      const x = sx0 + Math.cos(a * 0.3142) * r, y = sy0 + Math.sin(a * 0.3142) * r;
      if (clear(x, y) && far(x, y, [c.beacon], 90) && far(x, y, c.vaults.map(v => v.house.door), 70) && far(x, y, c.plots.map(p => p.door), 70) && far(x, y, STORES.map(door), 80)) c.quarter = [Math.round(x), Math.round(y)];
    }
    if (!c.quarter) c.quarter = [c.beacon[0] - 70, c.beacon[1] + 40];
    const [x, y] = c.quarter;
    c.solids.push([x - 34, y - 41, x + 34, y - 25]);
    c.glow = 0; c.crowd = crowdInit();
  }
  function drawQuarter(x, y) {
    const lamp = lampNow();
    box(x - 60, y - 40, 0, 120, 80, 1, (u, v) => u < 3 || v < 3 || u > 116 || v > 76 ? '#7a84b0' : (u >> 4) + (v >> 4) & 1 ? '#323a62' : '#3b4572', '#1c2133', '#141826');
    const [fx, fy] = P(x, y, 1), pulse = 0.75 + 0.25 * Math.sin(clock * 2);
    for (let j = -34; j <= 34; j++) for (let i = -76; i <= 76; i++) { const d = (i / 76) ** 2 + (j / 34) ** 2; if (d < 1) blend(fx + i, fy + j, lamp, (0.05 + 0.13 * nightness()) * (1 - d) * pulse * (1 - 0.3 * ease(clamp01(finaleF())))); }
  }
  function drawStage(x, y, perf) {
    const lamp = lampNow();
    box(x - 38, y - 42, 1, 76, 24, 1, '#8a94c0', '#4a5272', '#323a56');
    box(x - 34, y - 40, 2, 68, 16, 5, '#6a7294', '#454c68', '#2e344c');
    box(x - 34, y - 40, 7, 68, 2, 28, '#171b2c', '#10131f', '#0b0d17');
    const ch = choreoNow();
    for (const sx of [-35, 33]) { box(x + sx, y - 40, 7, 2, 2, 26, '#3a4260', '#262c44', '#1a1f33'); const [lx, ly] = P(x + sx + 1, y - 39, 34), lit = !ch.sway || ((clock * 2 | 0) + (sx < 0 ? 0 : 1)) % 2 === 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(lx + i, ly + j, lit ? '!' + lamp : shade(lamp, 0.35)); if (!lit) continue; for (let r = 2; r < 9; r++) blend(lx, ly + r * 2, lamp, (0.05 + 0.13 * nightness()) * (1 - r / 9)); }
    const [tx, ty] = P(x, y - 38, 26), sh = showNow();
    text(tx, ty - 26, sh.lines[0], '!' + lamp, { weight: 700, align: 'center' });
    text(tx, ty - 15, sh.lines[1], '!#ffffff', { weight: 700, align: 'center' });
    text(tx, ty - 4, 'AI HOST', '#8e99b8', { align: 'center' });
    const cc = curtainC();
    if (cc > 0.02) { const w = Math.max(2, Math.round(34 * cc)); qstat.curtain = cc; for (const sx of [-34, 34 - w]) box(x + sx, y - 41, 7, w, 2, 28, '#7a2a5c', '#5a1f44', '#401530'); }
    const [px, py] = P(x, y - 32, 7);
    if (perf && finaleF() >= 0.05) { const [wx, wy] = P(x + 6, y - 32, 30 + (calm || (clock * 4 | 0) % 2 ? 0 : 4)); for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) put(wx + i, wy + j, '#ffd95a'); qstat.wave++; }
    if (perf) { const lift = Math.abs(Math.sin(clock * 6)) * 2 | 0, sw = ch.sway ? Math.round(Math.sin(clock * 3) * 3) : 0; stamp(figure(perf, 'stand', 0.42), px + sw, py - lift); aiMark(px + sw, py - 30 - lift); }
  }
  function drawBanner(x, y, col, lit) {
    box(x - 1, y - 1, 0, 2, 2, 26, '#3a4260', '#262c44', '#1a1f33');
    box(x - 6, y - 1, 12, 12, 1, 12, col, shade(col, 0.68), shade(col, 0.46));
    const [lx, ly] = P(x, y, 27), q0 = city.quarter, k = (lit ? 1 : 0.5) * (1 - 0.75 * clamp01(finaleF() * 1.7 - 0.35 - Math.abs(x - q0[0]) / 90));
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(lx + i, ly + j, lit && nightness() > 0.15 ? '!#ffe9a8' : '#7a8098');
    for (let r = 2; r < 7; r++) blend(lx + 0, ly + r, '#ffd95a', (0.04 + 0.12 * nightness()) * k * (0.7 + 0.3 * Math.sin(clock * 3 + x)));
  }
  function drawGlowPillar(x, y, g) {
    const fx = clock - stampFx.t0;
    box(x - 3, y - 3, 0, 6, 6, 34, '#262c44', '#1a1f33', '#10131f');
    for (let i = 0; i < 10; i++) { const [px, py] = P(x + 3, y + 3, 3 + i * 3), on = i < Math.round(g * 10) || (fx >= 0 && fx < 1.2 && (i + (fx * 14 | 0)) % 3 === 0); for (let k = 0; k < 2; k++) for (let j = 0; j < 2; j++) put(px - 1 + k, py - j, on ? '!#ffd95a' : '#3a4260'); }
  }
  // ---------- the doorstep postcard (round 7): stepping off the train, a calm picture of the quarter ahead ----------
  // a small pixel vista (stage lit in tonight's colour, the crew banners, the AI residents) with one honest line and one prompt.
  // it never blocks: any step, key, tap or Esc closes it, and it fades by itself. once per city per visit. no coins, nothing saved.
  const pcSeen = new Set(); let pc = null, pcWait = false, pcTrail = 0;
  function postcardPaint(cv, c, tm = 0) {   // tm: seconds since it appeared; 0 for the still picture (reduced motion)
    const g = cv.getContext('2d'), Wd = cv.width, Hd = cv.height, R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    let seed = [...c.id].reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7); const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
    const lamp = lampNow(), n = nightness();
    const top = hexMix('#9ec3ee', '#0b0e1d', 0.25 + 0.75 * n), low = hexMix(top, lamp, 0.22 + 0.2 * n);
    for (let i = 0; i < 8; i++) R(0, i * 5, Wd, 5, hexMix(top, low, i / 7));
    for (let i = 0; i < 22; i++) { const sx = (rnd() * Wd) | 0, sy = (rnd() * 20) | 0; if (n > 0.3 && (i * 3 + Math.floor(tm * 2)) % 7 !== 0) R(sx, sy, 1, 1, '#ffe9c8'); }
    for (let x = 0; x < Wd; x += 7 + ((rnd() * 5) | 0)) { const h = 14 + ((rnd() * 22) | 0), w = 6 + ((rnd() * 3) | 0); R(x, 42 - h, w, h, hexMix('#10131f', lamp, 0.07)); for (let yy = 42 - h + 3; yy < 40; yy += 4) for (let xx = x + 1; xx < x + w - 1; xx += 3) if (rnd() < 0.35 + 0.3 * n) R(xx, yy, 1, 2, '#ffd95a'); }
    for (let i = 0; i < c.crowd.length; i++) R(4 + ((i * 37 + (seed >>> 7)) % (Wd - 8)), 38 - (i % 3) * 3, 1, 2, '#ffd95a');   // one more lit window for every AI resident out tonight
    if (n < 0.3) for (let i = 0; i < 9; i++) R(((rnd() * Wd) | 0), ((rnd() * 18) | 0) + 2, 1, 1, '#ffffff');   // by day, a few glints in the sky
    R(0, 42, Wd, Hd - 42, '#1a1f33'); R(0, 42, Wd, 1, '#3a4260');
    for (let x = 0; x < Wd; x += 8) R(x + ((x / 8) & 1) * 4, 47 + ((x / 8) % 3) * 3, 3, 1, '#262c44');
    const sx = (Wd / 2 - 16) | 0;   // the stage, its screen and its two lamps in tonight's colour
    R(sx, 30, 32, 14, '#262c44'); R(sx + 2, 32, 28, 8, '#05060b'); R(sx + 3, 33, 26, 6, hexMix(lamp, '#05060b', 0.35 + 0.08 * Math.sin(tm * 2))); R(sx + 3, 33, 26, 1, lamp);
    for (let i = 0; i < 4; i++) R(sx + 6 + i * 6, 35 + ((i + Math.floor(tm * 2)) & 1), 3, 2, lamp);
    R(sx - 3, 26, 2, 18, '#3a4260'); R(sx + 33, 26, 2, 18, '#3a4260');
    for (const lx of [sx - 3, sx + 33]) { R(lx - 1, 24, 4, 3, lamp); R(lx - 3, 22, 8, 1, hexMix(lamp, top, 0.7)); R(lx - 2, 23, 6, 1, hexMix(lamp, top, 0.5)); }
    [CREWS[0][1], CREWS[1][1], CREWS[2][1], '#2a3045'].forEach((col, i) => { const px = i < 2 ? 24 + i * 15 : Wd - 24 - (3 - i) * 15 - 8; R(px, 30, 1, 14, '#59617c'); R(px + 1, 30, 7, 6, col); R(px + 1, 36, 7, 1, hexMix(col, '#05060b', 0.5)); });
    const shirts = ['#4da8ff', '#ff4fd8', '#14f195', '#ffd95a', '#c070ff'];   // the residents, one small figure each
    for (let i = 0; i < Math.min(c.crowd.length, 9); i++) { const rx = sx - 6 + ((i * 53) % 44) + Math.round(Math.sin(tm * 0.8 + i * 2)), ry = 46 + (i % 3) * 3; R(rx, ry - 5, 3, 3, ['#e8b894', '#c98f6a', '#f2cfa8'][i % 3]); R(rx, ry - 2, 3, 4, hexMix(shirts[i % 5], '#05060b', 0.25)); R(rx, ry - 7, 3, 1, '#4de0ff'); }   // a cyan tick over every head: they are AI
    for (let k = 0; k < 6; k += 2) { R(sx + 13 + k, 48, 1, 1, '#8892b0'); R(sx + 13 + k, 55, 1, 1, '#8892b0'); } for (let k = 0; k < 8; k += 2) { R(sx + 13, 48 + k, 1, 1, '#8892b0'); R(sx + 18, 48 + k, 1, 1, '#8892b0'); }   // an empty dotted spot: yours
    for (let x = 0; x < Wd; x += 2) { R(x, 0, 1, 1, lamp); R(x + 1, Hd - 1, 1, 1, lamp); } for (let y = 0; y < Hd; y += 2) { R(0, y + 1, 1, 1, lamp); R(Wd - 1, y, 1, 1, lamp); }   // a stamp-perforation edge in tonight's colour
    R(1, 1, Wd - 2, 1, hexMix(lamp, '#05060b', 0.6)); R(1, Hd - 2, Wd - 2, 1, hexMix(lamp, '#05060b', 0.6));   // and a darker inner bevel
    for (let a = 0; a < 16; a++) { const an = a / 16 * Math.PI * 2; R(Wd - 12 + Math.round(Math.cos(an) * 5), 12 + Math.round(Math.sin(an) * 5), 1, 1, '#ffd95a'); } R(Wd - 14, 12, 5, 1, '#ffd95a'); R(Wd - 13, 10, 3, 1, '#ffd95a'); R(Wd - 13, 14, 3, 1, '#ffd95a');   // a round postmark, like the passport stamp
    R(2, 38, 14, 8, '#4da8ff'); R(4, 40, 4, 4, '#ffe27a'); R(10, 40, 4, 4, '#1a2a3a'); R(2, 44, 14, 1, '#ffffff');   // the train, doors open
  }
  // one clock for the card and the stage: during the finale the card says so, otherwise it says what is on and for how long
  const postcardTime = () => finaleF() >= 0 ? 'CURTAIN CALL · THE NEXT EVENT STARTS ON THE HOUR' : (n => `${eventNow()} ON NOW · ${n.mins} MIN LEFT · THEN ${n.name}`)(nextEvent());
  // the card knows your passport: a stamp waits at the stage, or you have been here already. honest and free, no coins
  const postcardPass = () => `PASSPORT ${me.stamps.size} OF ${CITIES.length} · ${me.stamps.has(city.id) ? 'STAMPED HERE ALREADY, WELCOME BACK' : 'A STAMP WAITS AT THE STAGE, FREE'}`;
  function postcardShow() {
    if (sheet && !pc && !pcSeen.has(city.id)) { pcWait = true; return; }
    if (pc || sheet || pcSeen.has(city.id) || !city.quarter) return;
    document.getElementById('postcard')?.remove();   // a card still fading out from the last city makes way for this one
    pcSeen.add(city.id);
    const el = document.createElement('div'); el.id = 'postcard'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite'); el.setAttribute('aria-atomic', 'true');
    const ev = eventNow(), nx = nextEvent(), nres = city.crowd.length;
    el.innerHTML = `<canvas width="128" height="56"></canvas><div class="pck">${esc(city.name)} · ${esc(hourWord())} · TONIGHT ${esc(ev)}</div><div class="pcl">${nres} AI RESIDENTS AT THE STAGE · NO OTHER HUMANS HERE YET</div><div class="pcl">THE CYAN TICK MARKS AN AI · THE DOTTED SPOT IS YOURS</div>${invite ? `<div class="pcp">${esc(invite.name)} SENT YOU HERE · NOBODY HAS CHECKED THAT NAME</div>` : ''}<div class="pcp">${esc(postcardPass())}</div><div class="pcw">${esc(postcardTime())} · WALK IN</div>`;
    postcardPaint(el.querySelector('canvas'), city);
    el.onclick = postcardHide; document.body.appendChild(el);
    requestAnimationFrame(() => el.classList.add('on'));
    pc = { t0: clock, x: me.x, y: me.y, el, last: 0 }; qstat.cards++;
  }
  function postcardHide() { if (!pc) return; const el = pc.el; pc = null; pcTrail = clock + 10; el.classList.remove('on'); if (calm) el.remove(); else setTimeout(() => el.remove(), 700); }
  function postcardTick() {
    if (pc && !calm && !document.hidden && clock - pc.last >= 0.25) { pc.last = clock; postcardPaint(pc.el.querySelector('canvas'), city, clock - pc.t0); qstat.cardFrames++; }
    if (!pc && pcWait && !sheet && !busy) { pcWait = false; postcardShow(); }
    if (pc && (sheet || inside() || me.moving || Math.hypot(me.x - pc.x, me.y - pc.y) > 3 || clock - pc.t0 > 14)) postcardHide(); }
  addEventListener('keydown', e => { if (pc && !/^Shift/.test(e.code)) postcardHide(); });
  function quarterTick(dt) {
    const q = city.quarter; if (!q || inside()) return;
    const d = Math.hypot(me.x - q[0], me.y - (q[1] - 4));
    if (d < 220) { crowdStep(dt); crowdApart(dt); }
    city.glow = d < 80 ? Math.min(1, (city.glow || 0) + dt * 0.03) : Math.max(0, (city.glow || 0) - dt * 0.004);
    if (invite && !inviteHello && clock > 3 && !sheet) {
      inviteHello = true; qstat.greets++; chat(nearestResident().owner.name, `welcome, friend of ${invite.name.toLowerCase()}. their banner is on the plaza by the train. i am a bot, and this is a devnet experiment`, 'dim');
      log(`you followed an invite to <b>${esc(invite.name)}</b> · nobody has checked it, so treat it like any link`, 'dim');
    }
    if (!guideOn() && !welcomed && clock > 5 && !me.stamps.size && d > 60 && !sheet) {
      welcomed = true; qstat.greets++; chat(nearestResident().owner.name, `hey ${me.tag}, follow the little lights to the quarter. there is a stage and a crowd of us bots`, 'dim');
    }
    guideTick(dt); guideButton();
    if (finaleF() < 0 && callIn() <= 3 && callIn() > 0 && d < 220 && !sheet && !guideOn() && soonSaid !== hourKey()) { soonSaid = hourKey(); qstat.soon++; chat(city.vaults[5]?.owner.name || pick(city.vaults).owner.name, 'the curtain call is soon, in the last minute of the hour. the stage lights go warm. stay if you like. i am a bot', 'dim'); }
    // honest presence (pass 1): the lantern is only for someone who was at the plaza before the last minute began (not saved, never paid)
    if (finaleF() < 0) { if (d < 150 && !sheet) { here = hourKey(); lateSaid = ''; } }
    else if (finaleF() >= 0.15 && d < 110 && !sheet && here !== hourKey() && lateSaid !== hourKey()) { lateSaid = hourKey(); qstat.late++; chat(city.vaults[5]?.owner.name || pick(city.vaults).owner.name, 'you arrived for the last of the night, so no lantern this time. they are for people who were here before the curtain. come early next hour, i am a bot', 'dim'); }
    if (finaleF() >= 0.15 && d < 110 && !sheet && here === hourKey() && !me.nights.includes(hourKey())) {
      me.nights.push(hourKey()); if (me.nights.length > 60) me.nights.shift(); qstat.pips++;
      pop('I WAS THERE', '!#ffd95a'); log(`you were at the stage for the last of ${eventNow().toLowerCase()} · a lantern for your passport (${me.nights.length}) · nothing to win, nothing to spend`, 'gold'); save();
    }
    if (d < 62 && !me.stamps.has(city.id)) {
      if (!me.stamps.size && !guideOn()) { qstat.greets++; chat(nearestResident().owner.name, `welcome to the quarter, ${me.tag}. tonight is ${eventNow().toLowerCase()}. press E for banners and your passport. i am a bot`, 'dim'); }
      me.stamps.add(city.id); pop('STAMP', '!#ffd95a'); stampMoment(city);
      // your first stamp comes with a free outfit, so MY THINGS is never empty. one per player; it resells for a few pennies, not the shop price
      if (me.stamps.size === 1 && !me.gift && !me.skins.has(SKINS[0].id)) { me.gift = SKINS[0].id; me.skins.add(me.gift); log(`a gift for your first stamp · the <b>${SKINS[0].name}</b> outfit is yours, free · play only, see MY THINGS`, 'gold'); }
      log(`passport stamped · <b>${city.name}</b> quarter · ${me.stamps.size} of ${CITIES.length}`, 'gold');
      if (me.stamps.size === CITIES.length) { me.wallet += 0.5; me.xp += 20; log(`passport full · every quarter visited · +${sol(0.5)} play coins`, 'gold'); }
      save();
    }
    // quiet while you read (pass 9): with any panel open the plaza stops talking, so nothing interrupts the words in front of you
    if (!sheet && finaleF() < 0 && Math.hypot(me.x - q[0], me.y - (q[1] - 22)) < 16 && clock >= nextCheer) {
      nextCheer = clock + 9; qstat.cheers++; city.glow = Math.min(1, (city.glow || 0) + 0.15); pop('CHEERS', '!#ffd95a');
      for (const v of city.vaults.slice(0, 2)) chat(v.owner.name, pick(['go go go', 'the front row has a star', 'hands up for ' + me.tag.toLowerCase(), 'encore']));
    }
    if (d < 120 && !sheet) { const sh = showNow(); if (sh.key !== lastShow) { lastShow = sh.key; qstat.shows++; chat(city.vaults[5]?.owner.name || pick(city.vaults).owner.name, sh.say, 'dim'); } }
    if (d < 120 && !sheet && clock >= nextQ) { nextQ = clock + 9 + Math.random() * 8; chat(pick(city.vaults).owner.name, pick(finaleF() >= 0 ? FAREWELL : QLINES[eventNow()])); }
  }

  // THE GUIDE (round 5): a named AI resident, WREN, meets a first-time visitor and walks ahead: the plaza, the stage, the crew banners,
  // tonight's event, the passport. it waits for you at every stop, says one short line per stop, shows once (saved), and ESC skips it.
  // wander off for 25 seconds and it says one line and goes home. it never takes a key and never blocks you.
  const GUIDE_NAME = 'WREN';
  let guide = null, guideForce = false;
  const guideOn = () => !!guide && !guide.done;
  const guideStops = () => {
    const [qx, qy] = city.quarter, ev = eventNow(), nx = nextEvent();
    return [
      [qx, qy + 30, 'HI, FOLLOW ME · I AM A BOT'],
      [qx, qy - 14, 'THE STAGE · ' + ev],
      [qx - 40, qy + 24, 'CREW BANNERS · CLAIM ONE'],
      [qx + 44, qy - 10, `THE GLOW FILLS AS WE GATHER`],
      [qx, qy + 4, 'E HERE: BANNERS + PASSPORT'],
    ];
  };
  function guideEnd(save, why) {
    if (!guide || guide.done) return;
    guide.done = true; guide.fade = clock; guide.say = why || guide.say;
    if (save) { me.guided = true; save_(); }
  }
  const save_ = () => save();
  function guideSkip() { document.getElementById('skiptour')?.remove(); if (guideOn()) { guideEnd(true, 'ok, i will be around'); qstat.guideSkips++; } }
  function guideTick(dt) {
    if (me.guided || !city.quarter) { if (guide && !guide.done) guide.done = true; return; }
    if (!guide || guide.city !== city.id) {
      if (guide && guide.done && guide.city === city.id) return;
      // a returning visitor who already has stamps never gets the tour unasked (pass 8); only TAKE THE TOUR AGAIN starts it
      if (me.stamps.size && !guideForce) { me.guided = true; save(); return; }
      guide = { city: city.id, x: me.x + 14, y: me.y + 6, step: 0, wait: 0, away: 0, stuck: 0, mv: false, up: false, look: city.vaults[2].look, say: '', done: false, born: clock };
      qstat.greets++; qstat.guides++;
      chat(GUIDE_NAME, `hi ${me.tag}, i am ${GUIDE_NAME}, a bot who lives here. follow me and i will show you the quarter. escape skips me`, 'dim');
    }
    if (guide.done) return;
    if (sheet) return;
    const g = guide, st = guideStops(), [tx, ty, say] = st[g.step], dp = Math.hypot(me.x - g.x, me.y - g.y), dt2 = Math.hypot(tx - g.x, ty - g.y);
    g.away = dp > 170 ? g.away + dt : 0;
    if (g.away > 25) { chat(GUIDE_NAME, 'still here when you want a tour', 'dim'); guideEnd(false, 'still here when you want'); return; }
    if (dt2 > 3) {
      g.say = g.step === 0 && clock - g.born < 6 ? say : '';
      // eased pace (pass 2): she speeds up and slows down, and stands and waves when you lag instead of striding on
      const lag = dp > 90 && g.step > 0; g.wave = lag; g.v = (g.v || 0) + ((lag ? 0 : Math.min(44, 10 + dt2 * 1.6)) - (g.v || 0)) * Math.min(1, dt * 4);
      if (lag && g.v < 1) { g.mv = false; return; }
      const s = Math.min(dt2, g.v * dt), dx = (tx - g.x) / dt2 * s, dy = (ty - g.y) / dt2 * s, ox = g.x, oy = g.y;
      if (!blocked(g.x + dx, g.y + dy)) { g.x += dx; g.y += dy; } else if (!blocked(g.x + dx, g.y)) g.x += dx; else if (!blocked(g.x, g.y + dy)) g.y += dy;
      g.mv = Math.hypot(g.x - ox, g.y - oy) > 0.01; g.up = dy < 0;
      g.stuck = g.mv ? 0 : g.stuck + dt;
      if (g.stuck > 1.5) { g.x += (tx - g.x) * 0.5; g.y += (ty - g.y) * 0.5; g.stuck = 0; }
      return;
    }
    g.mv = false; g.v = 0; g.wave = dp > 34; g.say = say;
    if (g.wait === 0) { g.wait = clock; if (g.step > 0) { qstat.guideBeats++; chat(GUIDE_NAME, say.toLowerCase() + (g.step === 1 ? '. tonight on the stage' : g.step === 3 ? `. ${nextEvent().name.toLowerCase()} is next, in ${nextEvent().mins} minutes` : ''), 'dim'); } else qstat.guideBeats++; }
    if (dp < 34 && clock - g.wait > 2.2) {
      if (g.step >= st.length - 1) {
        // the hand-off (pass 4): who to say hello to, when the next event is, and where the other stamps are. said once, kept light
        const nx = nextEvent(), who = city.crowd.map((w, i) => [Math.hypot(me.x - city.quarter[0] - w.x, me.y - city.quarter[1] - w.y), city.vaults[i]]).sort((u, v) => u[0] - v[0])[0][1].owner.name, left = CITIES.filter(c => !me.stamps.has(c.id));
        chat(GUIDE_NAME, `that is the quarter. ${who} is a bot who knows the stage, say hi. next up is ${nx.name.toLowerCase()} in ${nx.mins} minutes`, 'dim');
        chat(GUIDE_NAME, left.length ? `the train takes you to ${left.map(c => c.name).join(' and ')}, each with its own quarter and stamp. you can claim a banner and copy its invite link here` : 'your passport is full. you can claim a banner and copy its invite link here', 'dim');
        log('the guide has shown you around · play coins and devnet only', 'dim');
        guideEnd(true, `NEXT: ${nx.name} IN ${nx.mins}M`);
        qstat.handoff++;
      } else { g.step++; g.wait = 0; }
    }
  }
  addEventListener('keydown', e => { if (e.code === 'Escape' && !sheet && guideOn()) guideSkip(); });
  // a visible SKIP for phones and anyone without Esc (pass 1), and a way to take the tour again from the quarter panel
  function guideButton() {
    let b = document.getElementById('skiptour');
    if (guideOn() && !sheet) {
      if (!b) { b = document.createElement('button'); b.id = 'skiptour'; b.textContent = 'SKIP TOUR'; b.onclick = guideSkip; document.body.appendChild(b); }
    } else b?.remove();
  }
  function guideAgain() { me.guided = false; guideForce = true; guide = null; save(); close(); }
  function guideDraw(layer, chips) {
    const g = guide; if (!g || (g.done && (clock - g.fade > 6 || !g.say))) return;
    const [fx, fy] = P(g.x, g.y, 1), bob = g.mv ? Math.abs(Math.sin(clock * 10)) * 2 | 0 : Math.abs(Math.sin(clock * 3)) * 1.5 | 0;
    layer.push([g.x + g.y + 6, () => { shadow(fx, fy, 6); ring(fx, fy, 9, '!#ffd95a'); stamp(figure(g.look, g.mv && g.up ? 'back' : 'stand', 0.42), fx, fy - bob); aiMark(fx, fy - 30 - bob);
      // her own lantern (pass 3), in tonight's event colour, so a newcomer can tell her from the five residents at a glance
      const lc = lampNow(), lx = fx - 10, ly = fy - 12 - bob + Math.round(Math.sin(clock * 3));
      for (let j = 0; j < 2; j++) put(lx, ly - 5 - j, '#3a4260');
      for (let j = 0; j < 4; j++) for (let i = -1; i <= 1; i++) put(lx + i, ly - j, i === 0 || j === 0 || j === 3 ? '!' + lc : '#5a6080');
      for (let j = -6; j <= 6; j++) for (let i = -8; i <= 8; i++) { const d = Math.hypot(i, j * 1.3); if (d < 8) blend(lx + i, ly - 2 + j, lc, 0.16 * (1 - d / 8)); }
      qstat.lantern++;
      if (g.wave) { const w = Math.sin(clock * 8) > 0 ? 0 : 1; for (let j = 0; j < 4; j++) put(fx + 8 + w, fy - 24 - j - bob, '!#ffd95a'); put(fx + 9 - w, fy - 28 - bob, '!#ffd95a'); } }]);
    if (g.say && !(g.done && clock - g.fade > 4)) chips.push(() => chip(fx, fy - 58, `AI · ${g.say}`, '#ffd95a'));
  }
  const bannerAt = i => [city.quarter[0] - 42 + i * 28, city.quarter[1] + 34];
  const CREWBLURB = ['hangs the lanterns and opens market night', 'paints the signs and writes the quiz', 'keeps the stage warm after dark'];
  // the invite link (pass 4): ?crew=NAME&c=N shows a friend a crew's banner and a hello. only a name and a colour travel in it,
  // cleaned to letters, digits and spaces and cut to 14, and the panel says plainly that nobody checked it. nothing is stored.
  const cleanCrew = v => String(v || '').toUpperCase().replace(/[^A-Z0-9 ]/g, '').replace(/\s+/g, ' ').trim().slice(0, 14);
  const invite = (() => { const q = new URLSearchParams(location.search), name = cleanCrew(q.get('crew')), c = parseInt(q.get('c'), 10); return name ? { name, col: BANNERS[c >= 0 && c < BANNERS.length ? c : 2] } : null; })();
  const inviteLink = () => me.crew ? `${location.href.split(/[?#]/)[0]}?crew=${encodeURIComponent(me.crew.name)}&c=${Math.max(0, BANNERS.indexOf(me.crew.col))}` : '';
  let inviteHello = false;
  const crewInfo = i => i === 0 ? (me.crew ? [me.crew.name, me.crew.col, true] : invite ? [invite.name, invite.col, 'invite'] : ['AN OPEN BANNER', '#2a3045', false]) : [CREWS[i - 1][0], CREWS[i - 1][1], null];
  const nextEvent = () => ({ name: EVENTS[(Math.floor(Date.now() / 36e5) + 1) % 3], mins: Math.ceil((36e5 - Date.now() % 36e5) / 6e4) });
  // the stage show (pass 5): the hourly event is something you can watch. every line is short enough for the stage screen,
  // the host is an AI resident, and nothing here wins a prize: it is play-only.
  const TRACKS = ['NEON RAIN', 'LAST TRAIN', 'LANTERN WALTZ', 'SNOW LIGHT'];
  const QUIZ = [['HOW MANY', 'CITIES HERE?', '3'], ['COUNCIL AIS,', 'HOW MANY?', '5'], ['ARE COINS', 'REAL MONEY?', 'NO, PLAY'], ['WHICH NETWORK', 'IS THIS?', 'DEVNET'], ['BANNERS ON', 'THE PLAZA?', '4'], ['STAMPS FOR A', 'FULL PASSPORT?', '3']];
  function showNow(e = eventNow(), t = Date.now()) {
    if (finaleF(t + skew) < 0 && (t + skew) % 36e5 < OPENSAY) return { key: 'O' + e, lines: ['TONIGHT', e], say: `welcome back, ${e.toLowerCase()} starts now` };
    if (finaleF(t + skew) >= 0) return { key: 'F', lines: ['THANKS FOR', 'COMING'], say: `thanks for coming, that is the end of ${e.toLowerCase()}. the next event starts on the hour` };
    if (e === 'STAGE SET') { const n = Math.floor(t / 15000) % TRACKS.length; return { key: 'T' + n, lines: ['NOW PLAYING', TRACKS[n]], say: `now playing: ${TRACKS[n].toLowerCase()}` }; }
    if (e === 'QUIZ NIGHT') {
      const n = Math.floor(t / 20000) % QUIZ.length, q = QUIZ[n], shown = t % 20000 > 12000;
      return shown ? { key: 'A' + n, lines: ['ANSWER', q[2]], say: `the answer is ${q[2].toLowerCase()}` } : { key: 'Q' + n, lines: [q[0], q[1]], say: `${q[0].toLowerCase()} ${q[1].toLowerCase()}` };
    }
    return { key: 'M', lines: ['MARKET NIGHT', 'STALLS OPEN'], say: 'the stalls are open. play coins only' };
  }
  // residents with routines (pass 7): the five AI residents in the crowd walk between the stage front, the banners, the stalls
  // and the glow pillar, wait a few seconds at each, and never leave the plaza. all of them stay labelled as AI.
  const QSTOPS = [[0, -16], [-24, -16], [24, -16], [-42, 28], [-14, 28], [14, 28], [42, 28], [-46, 10], [46, 12], [40, -12], [0, 6], [-20, 4], [20, 4]];
  const crowdInit = () => QOFF.map(([x, y], i) => ({ x, y, tx: x, ty: y, wait: 0.5 + i * 0.7, dy: 0, mv: false }));
  // walkers keep their feet (pass 17): residents keep APART units from each other and step around you, so no two sprites overlap
  const APART = 8;
  function crowdApart(dt) {
    const q = city.quarter, px = me.x - q[0], py = me.y - q[1], cr = city.crowd, mv = Math.min(30 * dt, 3);
    const shove = (c, fx, fy, d, gap) => { const k = d < 0.01 ? 1 : 1 / d, a = Math.min(mv, gap); c.x += (d < 0.01 ? 1 : fx) * k * a; c.y += (d < 0.01 ? 0 : fy) * k * a; };
    for (let i = 0; i < cr.length; i++) {
      for (let j = i + 1; j < cr.length; j++) {
        const a = cr[i], b = cr[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
        if (d < APART) { shove(b, dx, dy, d, (APART - d) / 2 + 0.2); shove(a, -dx, -dy, d, (APART - d) / 2 + 0.2); }
      }
      const c = cr[i], dx = c.x - px, dy = c.y - py, d = Math.hypot(dx, dy);
      if (d < APART + 2) shove(c, dx, dy, d, APART + 2 - d);
      c.x = Math.max(-58, Math.min(58, c.x)); c.y = Math.max(-19, Math.min(34, c.y));
    }
  }
  // pass 2: residents keep the hour. after dusk each carries a small lantern, deep at night they walk slower and every other one
  // sits down between stops (with one honest line), and by day all of it stops. a pure rule so it can be tested.
  const residentNight = (n = nightness()) => ({ lantern: n > 0.35, slow: n >= 1 ? 0.6 : n > 0.35 ? 0.8 : 1, sits: n >= 0.9 });
  // at dawn (the morning half of the grey hours) they stretch: a small slow hop, and none at all under reduced motion
  const residentDawn = (h = hourNow()) => { const n = nightness(h); return h < 12 && n > 0 && n < 1 && !calm; };
  const sitting = (w, i, n = nightness()) => residentNight(n).sits && !w.mv && i % 2 === 1;
  function crowdStep(dt) {
    const fin = finaleF() >= 0.05;
    city.crowd.forEach((c, i) => { c.fin = fin; if (fin && GATHER[i]) { c.tx = GATHER[i][0]; c.ty = GATHER[i][1]; c.wait = 0; } });
    for (const c of city.crowd) {
      if (c.wait > 0) {
        c.wait -= dt; c.mv = false;
        if (c.wait <= 0) {
          // pick a stop nobody else is heading for (pass 17), trying a few times
          for (let t = 0; t < 5; t++) {
            const [sx, sy] = pick(QSTOPS), nx = Math.max(-56, Math.min(56, sx + Math.random() * 8 - 4)), ny = Math.max(-18, Math.min(32, sy + Math.random() * 6 - 3));
            c.tx = nx; c.ty = ny;
            if (city.crowd.every(o => o === c || Math.hypot(o.tx - nx, o.ty - ny) >= APART)) break;
          }
        }
        continue;
      }
      const dx = c.tx - c.x, dy = c.ty - c.y, d = Math.hypot(dx, dy);
      if (d < 1.5) { c.wait = 4 + Math.random() * 7; c.mv = false; continue; }
      const st = Math.min(d, 14 * (c.fin ? 1 : residentNight().slow) * dt); c.x += dx / d * st; c.y += dy / d * st; c.dy = dy; c.mv = true;
    }
  }
  // first-sight honesty (pass 18): every resident in the plaza, and the stage host, wears a tiny AI mark all the time,
  // so nobody can mistake the crowd for players.
  function aiMark(x, y) {
    for (let j = 0; j < 7; j++) for (let i = -6; i <= 6; i++) put(x + i, y + j, '#0b0d17');
    for (let i = -6; i <= 6; i++) { put(x + i, y - 1, '#4a6a9a'); put(x + i, y + 7, '#4a6a9a'); }
    text(x, y - 1, 'AI', '!#8fd3ff', { size: 6, weight: 700, align: 'center' });
    qstat.marks++;
  }
  // the passport card (pass 6): each city's stamp is a small picture on a 24 by 24 grid, in the city's own two colours.
  // earned stamps are lit, the rest are grey outlines. drawn once and kept.
  const stampArt = {};
  function stampPic(c, got) {
    const key = c.id + got;
    if (stampArt[key]) return stampArt[key];
    const cv = document.createElement('canvas'); cv.width = cv.height = 24;
    const g = cv.getContext('2d'), a = got ? c.tint[0].slice(1) : '#3a4260', b = got ? c.tint[1].slice(1) : '#262c44', dot = (x, y, w = 1, h = 1, col = a) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) { const d = Math.hypot(x - 11.5, y - 11.5); if (d < 11.5 && d >= 9.5) dot(x, y); }
    [[6, 14, 3, 5], [9, 11, 3, 8], [12, 13, 3, 6], [15, 10, 3, 9]].forEach(([x, y, w, h]) => dot(x, y, w, h, b));
    if (got) [[7, 15], [10, 13], [13, 15], [16, 12]].forEach(([x, y]) => dot(x, y, 1, 1, '#ffe9a8'));
    if (c.sky === 'rain') for (let i = 0; i < 5; i++) dot(7 + i * 2, 6 + (i * 3) % 4, 1, 2, a);
    else if (c.sky === 'embers') { for (let x = 8; x < 16; x++) for (let y = 4; y < 9; y++) if (Math.hypot(x - 11.5, y - 9) < 3.6) dot(x, y, 1, 1, a); }
    else for (const [x, y] of [[8, 6], [12, 5], [15, 7], [10, 8], [13, 9]]) dot(x, y, 1, 1, got ? '#e8f4ff' : a);
    return stampArt[key] = cv.toDataURL();
  }
  // the stamp moment (pass 15): earning a stamp slams its picture up for a couple of seconds, bursts the plaza lamps and flashes the glow
  // pillar. it never takes a key or blocks the world, and it stays out of the way if a panel is open.
  let stampFx = { t0: -99 };
  function stampMoment(c) {
    stampFx = { t0: clock };
    if (sheet) return;
    document.getElementById('stampfx')?.remove();
    const el = document.createElement('div'); el.id = 'stampfx'; el.setAttribute('role', 'status');
    el.innerHTML = `<img alt="" src="${stampPic(c, true)}"><div>STAMPED · ${esc(c.name)}</div>`;
    document.body.appendChild(el); setTimeout(() => el.remove(), 2400);
  }
  // event choreography (pass 19): each hourly event has its own calm motion. stage set: the host sways and the stage lamps trade off.
  // quiz night: the crowd hops when an answer is revealed. market night: the stall lanterns swing. two or three small moves each, nothing flashes.
  const choreoNow = (e = eventNow(), t = Date.now()) => ({ sway: e === 'STAGE SET', hands: e === 'QUIZ NIGHT' && showNow(e, t).lines[0] === 'ANSWER', swing: e === 'MARKET NIGHT' });
  let lastShow = null;
  function drawStall(x, y, col, lit) {
    box(x - 6, y - 5, 0, 12, 10, 8, '#3a4260', '#262c44', '#1a1f33');
    box(x - 7, y - 6, 8, 14, 12, 2, col, shade(col, 0.68), shade(col, 0.46));
    const [lx0, ly] = P(x, y + 6, 6), lx = lx0 + (lit ? Math.round(Math.sin(clock * 2 + x) * 2) : 0);
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(lx + i, ly + j, lit ? '!#ffe9a8' : '#5a6080');
    if (lit) for (let r = 2; r < 8; r++) blend(lx, ly + r, '#ffd95a', 0.18 * (1 - r / 8));
  }
  let nextQ = 0, nextCheer = 0, welcomed = false;
  const qstat = { greets: 0, cheers: 0, shows: 0, marks: 0, guides: 0, handoff: 0, pips: 0, late: 0, wave: 0, soon: 0, farewell: 0, curtain: 0, lantern: 0, guideBeats: 0, guideSkips: 0, cards: 0, cardFrames: 0 };
  // the first-minute welcome: until your first stamp, a trail of lit dots runs from you to the plaza and a resident says hello
  // one calm line that says what this place is, until your first stamp (pass 10)
  const quarterCaption = () => me.stamps.size === 0 ? 'A DISTRICT FOR COMMUNITIES · STAMPS ARE FREE · DEVNET' : '';
  const quarterPath = () => !!city.quarter && !inside() && (me.stamps.size === 0 || clock < pcTrail) && Math.hypot(me.x - city.quarter[0], me.y - city.quarter[1]) > 60;
  const nearestResident = () => city.vaults.slice().sort((a, b) => Math.hypot(a.house.door[0] - me.x, a.house.door[1] - me.y) - Math.hypot(b.house.door[0] - me.x, b.house.door[1] - me.y))[0];
  function drawPath() {
    const [qx, qy] = city.quarter, tx = qx, ty = qy + 28, dx = tx - me.x, dy = ty - me.y, d = Math.hypot(dx, dy), n = Math.min(26, d / 9 | 0);
    for (let i = 1; i <= n; i++) {
      const f = i / (n + 1) * (d - 20) / d + 14 / d, [px, py] = P(me.x + dx * f, me.y + dy * f, 0), lit = (i - (clock * 5 | 0)) % 6 === 0;
      for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) put(px + k, py + j, lit ? '!#ffe9a8' : '!#b98a2a');
      if (lit) blend(px, py, '#ffd95a', 0.3);
    }
  }
  function claimCrew() {
    const name = cleanCrew($('dn')?.value);
    if (!name) { note = 'give your crew a name first'; return render(); }
    me.crew = { name, col: sheet?.bc || me.crew?.col || BANNERS[2] }; save();
    note = `${name} has a banner in every quarter`; log(`your crew <b>${esc(name)}</b> has a banner in every quarter · only you can see it until there is a server`, 'gold'); render();
  }
  // you step off the train at the corner shop in every city
  function spawn() { const [kx, ky] = gx(...SPOT.shop.c); me.x = kx; me.y = ky + 34; }
  async function travel(c) {
    if (busy || c === city) return;
    leaveHome(); close(); busy = true; keys.clear();
    $('loading').hidden = false;
    if (!c.img) { await bake(c, progress); ({ W, H, SC, OX, OY } = base); }
    show(c);
    spawn();
    me.ping = null;
    $('loading').hidden = true; busy = false; postcardShow();
    log(`you rode into <b>${c.name}</b> · ${c.vibe}`, 'gold');
    if (Math.random() < 0.7) setTimeout(() => chat(pick(talkers()), pick([`welcome to ${c.name.toLowerCase()}`, 'new face', `${c.name.toLowerCase()} >>> every other city`])), 1800);
  }

  // ---------- inside your home: a room of its own, baked once per look of the house ----------
  let room = null, outside = null, tvOn = false, chillAt = 0;
  const inside = () => !!room?.in;
  const ROOMR = [100, 115, 130, 145, 160], SHOWS = ['the news says land is up again', 'a cooking show', 'reruns, again', 'a heist movie', 'pixel football', 'a show about a guy who bought downtown early'];
  function bakeRoom(st) {
    const key = `${st.tier}:${st.paint || 0}:${(st.deco || []).join()}`;
    if (room?.key === key) return room;
    const R = ROOMR[st.tier] || 100, S = 2 * R, x0 = 310 - R, y0 = 310 - R, WH = 56, coat = PAINT[st.paint || 0], big = st.tier >= 1, rich = st.tier >= 3;
    init(1920, 1080, ZOOM); OX = 960; OY = 230; lights.length = 0;
    const at = (x, y) => [x0 + x, y0 + y], solids = [];
    const piece = (x, y, z, dx, dy, dz, t, s, e, solid = true) => { block(x0 + x, y0 + y, z, dx, dy, dz, t, s, e); if (solid && z <= 2) solids.push([x0 + x, y0 + y, x0 + x + dx, y0 + y + dy]); };
    // planked floor, a rug in front of the tv, a glowing mat by the door
    obj(x0, y0, 0, S, S, 1, () => box(x0, y0, 0, S, S, 1, (u, v) => {
      if (u < 16 && Math.abs(v - 46) < 11) return u < 2 || Math.abs(v - 46) > 9 ? '!#14f195' : '#0c3a2a';
      if (u > 20 && u < 82 && v > 14 && v < 48) return u < 23 || u > 79 || v < 17 || v > 45 ? '#c8a060' : (u + v >> 2) & 1 ? '#5a2a3a' : '#4a2232';
      return mod(u, 12) < 1 ? '#3a2616' : hash(u / 12 | 0, (v + (u / 12 | 0) * 17) / 34 | 0, 3) > 0.5 ? '#6a4626' : '#5e3e22';
    }, '#2a1a10', '#20140c'));
    // the two back walls in your paint, night windows, the door out
    const wall = (k, door) => (u, v) => {
      if (v > WH - 4) return '#2a2018';
      if (v < 4) return '#1a1410';
      if (door && Math.abs(u - door) < 10 && v < 32) return Math.abs(u - door) > 8 || v > 30 ? '#c8a060' : Math.abs(u - door - 5) < 1 && Math.abs(v - 15) < 1 ? '!#ffd95a' : '#3a2616';
      const m = mod(u, 48);
      if ((!door || Math.abs(u - door) > 16) && m > 12 && m < 34 && v > 22 && v < 46) return m === 23 || v === 34 ? shade(coat, k * 0.6) : hash(u, v, 9) > 0.985 ? '!#ffffff' : '!#1c3060';
      return shade(coat, k);
    };
    obj(x0 - 6, y0 - 6, 0, 6, S + 6, WH, () => box(x0 - 6, y0 - 6, 0, 6, S + 6, WH, '#2a2018', '#1a1410', wall(0.8, 52)));
    obj(x0, y0 - 6, 0, S, 6, WH, () => box(x0, y0 - 6, 0, S, 6, WH, '#2a2018', wall(1), '#1a1410'));
    // tv on a stand, the couch facing it
    piece(30, 2, 1, 36, 8, 9, '#2a2a34');
    piece(32, 3, 10, 32, 3, 20, '#18181e', (u, v) => u < 1 || u > 30 || v < 1 || v > 18 ? '#22222a' : '#05070c', '#101016', false);
    piece(22, 52, 1, 54, 14, 7, '#8a3a52');
    piece(22, 62, 8, 54, 4, 11, '#7a2e46', '#6a2a3e', '#5a2234', false);
    piece(18, 50, 1, 4, 16, 13, '#6a2a3e'); piece(76, 50, 1, 4, 16, 13, '#6a2a3e');
    // a bed against the side wall
    piece(0, S - 56, 1, 3, 30, 18, '#4a2e18');
    piece(3, S - 56, 1, 40, 30, 7, '#5a3a22');
    piece(4, S - 55, 8, 38, 28, 3, '#e8e0d0', '#c8c0b0', '#a8a090', false);
    piece(16, S - 55, 11, 26, 28, 1, shade(coat, 1.6), shade(coat, 1.3), shade(coat, 1.1), false);
    piece(5, S - 52, 11, 9, 22, 2, '#ffffff', '#e0e0e8', '#c8c8d0', false);
    // a floor lamp, and for bigger homes a plant, an arcade cabinet and a fridge
    piece(S - 14, 70, 1, 2, 2, 30, '#59617c'); piece(S - 17, 67, 31, 8, 8, 5, '!#ffe0a0', '!#ffd080', '!#e8b860', false);
    solids.push([x0 + S - 17, y0 + 67, x0 + S - 9, y0 + 75]);
    if (big) {
      piece(4, 4, 1, 8, 8, 8, '#8a5a3a'); piece(1, 1, 9, 14, 14, 12, (u, v) => hash(u / 2 | 0, v / 2 | 0, 5) > 0.5 ? '#2f6a48' : '#1f4e36', '#2a5c40', '#1a4230', false);
      piece(S - 30, 2, 1, 14, 12, 30, '#1a1a2a', (u, v) => v > 16 && v < 27 && u > 2 && u < 11 ? (hash(u, v, 4) > 0.7 ? '!#ff4fd8' : '!#4da8ff') : v > 10 && v < 14 ? '!#ffd95a' : '#22224a', '#141428');
    }
    if (rich) piece(S - 56, 2, 1, 14, 10, 28, '#c8ccd8', (u, v) => u === 11 && v > 6 && v < 22 ? '#59617c' : v === 18 ? '#8a93ad' : '#dfe3ec', '#a8aec0');
    flush();
    light(...P(...at(S - 13, 71), 34), 120, '#ffd9a0', 0.9);
    light(...P(310, 310, 30), 300, '#ffcf90', 0.45, 0.7);
    light(...P(...at(48, 6), 20), 70, '#7cb8ff', 0.5);
    for (let u = 36; u < S; u += 48) light(...P(...at(u - 12, 0), 34), 50, '#4a6ab0', 0.4);
    if (big) light(...P(...at(S - 23, 10), 22), 60, '#ff4fd8', 0.5);
    const img = document.createElement('canvas');
    present([0.82, 0.76, 0.72], null, img);
    room = { key, img, depth, x0, y0, S, solids, big, tv: [x0 + 32, y0 + 6, 10],
      spots: [
        { id: 'door', at: at(10, 46), label: 'LEAVE · BACK OUTSIDE' },
        { id: 'couch', at: at(49, 46), label: 'CHILL ON THE COUCH' },
        { id: 'tv', at: at(48, 18) },
        { id: 'bed', at: at(52, S - 40), label: 'TAKE A NAP' },
        big && { id: 'arcade', at: at(S - 23, 22), label: 'PLAY THE ARCADE · G' },
      ].filter(Boolean) };
    return room;
  }
  function enterHome() {
    const st = homeOf();
    if (!st || !TIERS[st.tier] || inside()) return;
    close(); keys.clear();
    const r = bakeRoom(st);
    ({ W, H, SC, OX, OY } = base);
    outside = { x: me.x, y: me.y };
    world.querySelector('canvas.back')?.remove();
    r.img.className = 'back'; world.prepend(r.img);
    base.depth = r.depth; r.in = true;
    me.x = r.x0 + 26; me.y = r.y0 + 46; me.ping = null;
    cam = null; dirty = [0, 0, W, H];
    log(`you went inside your <b>${homeTier()}</b> · kick back · E on the green mat to leave`, 'green');
  }
  function leaveHome() {
    if (!inside()) return;
    room.in = false;
    world.querySelector('canvas.back')?.remove();
    city.img.className = 'back'; world.prepend(city.img);
    base.depth = city.depth;
    me.x = outside.x; me.y = outside.y; outside = null;
    cam = null; dirty = [0, 0, W, H];
  }
  function roomAct(f) {
    if (f.id === 'door') return leaveHome();
    if (f.id === 'tv') { tvOn = !tvOn; return log(tvOn ? `tv on · ${pick(SHOWS)}` : 'tv off', 'dim'); }
    if (f.id === 'arcade') return toggleTab('games');
    // a rest gives a little xp once a minute, never coins
    if (clock < chillAt) { pop('RESTED', '#9aa3c0'); return log('you are already rested · come back in a bit', 'dim'); }
    chillAt = clock + 60; pop(f.id === 'bed' ? 'Zzz' : 'CHILLIN', '!#7dffb0'); gain(2);
    log(f.id === 'bed' ? 'you took a nap · +2 XP' : 'you sank into the couch · +2 XP', 'green');
  }
  // the room's live bits: the tv picture and a ring on whatever you are next to
  function roomBits(spot, chips) {
    if (tvOn) {
      const [tx, ty, tz] = room.tv, C = ['!#4da8ff', '!#ff4fd8', '!#14f195', '!#ffd95a', '!#ff3b4f'];
      over.z = tx + ty + 40;
      for (let u = 1; u < 31; u++) for (let v = 1; v < 19; v++) {
        const [sx, sy] = P(tx + u, ty, tz + v);
        put(sx, sy, v % 3 === 0 ? '!#0a1a30' : C[((u >> 3) + (v >> 2) + (clock * 3 | 0)) % 5]);
      }
    }
    if (spot) chips.push(() => { const [sx, sy] = P(...spot.f.at, 0); ring(sx, sy, 10 + Math.sin(clock * 6) * 2, '!#14f195'); });
  }

  // ---------- feed, floating numbers, xp ----------
  const feed = [];
  function log(html, kind = '') {
    feed.unshift({ html, kind });
    feed.length = Math.min(feed.length, 5);
    $('feed').innerHTML = feed.map(f => `<li class="${f.kind}">${f.html}</li>`).join('');
  }
  const floats = [];
  const pop = (str, col) => floats.push({ str, col, t0: clock, x: me.x, y: me.y, z: 50 + floats.length * 11 });
  function gain(n) {
    const before = lvl();
    me.xp += n; pop(`+${n} XP`, '!#c070ff');
    const now = lvl();
    if (now > before) {
      log(`<b>LEVEL ${now}</b>`, 'gold');
      pop(`LEVEL ${now}`, '!#ffd95a');
      setTimeout(() => chat(pick(talkers()), pick([`grats on lvl ${now}`, 'gz', `lvl ${now} already?`, 'W'])), 1500);
    }
  }

  // ---------- walking ----------
  const keys = new Set();
  const blocked = (x, y) => {
    const hit = ([x0, y0, x1, y1]) => x > x0 - 3 && x < x1 + 3 && y > y0 - 3 && y < y1 + 3;
    if (inside()) return x < room.x0 + 3 || y < room.y0 + 3 || x > room.x0 + room.S - 3 || y > room.y0 + room.S - 3 || room.solids.some(hit);
    const [sx, sy] = P(x, y, 0);
    if (sx < 14 || sx > W - 14 || sy < 40 || sy > H - 6) return true;
    return city.solids.some(hit) || city.live.some(hit);
  };
  // tap to walk (pass 13): on a touch screen, tap the ground and you walk there; tap the E prompt to use what is in front of you.
  // a mouse and the keys work exactly as before, and any key press cancels a walk.
  let walkTo = null;
  function walkStep(dt) {
    const dx = walkTo.x - me.x, dy = walkTo.y - me.y, d = Math.hypot(dx, dy);
    if (d < 3) { walkTo = null; me.moving = false; return; }
    const step = Math.min(d, SPEED * dt * (has('sneakers') ? 4 / 3 : 1)), mx = dx / d * step, my = dy / d * step;
    const before = [me.x, me.y];
    if (!blocked(me.x + mx, me.y)) me.x += mx;
    if (!blocked(me.x, me.y + my)) me.y += my;
    me.moving = true; me.up = dx + dy < 0;
    if (me.x === before[0] && me.y === before[1]) { walkTo = null; me.moving = false; }
  }
  function walk(dt) {
    const ax = (keys.has('ArrowRight') || keys.has('KeyD')) - (keys.has('ArrowLeft') || keys.has('KeyA'));
    const ay = (keys.has('ArrowDown') || keys.has('KeyS')) - (keys.has('ArrowUp') || keys.has('KeyW'));
    if ((ax || ay) && walkTo) walkTo = null;
    if (!ax && !ay && walkTo && !sheet && !inside()) return walkStep(dt);
    me.moving = !!(ax || ay) && !sheet;
    if (!me.moving) return;
    // screen direction to world direction: screen right is +x -y, screen down is +x +y
    let dx = ax / 2 + ay, dy = ay - ax / 2;
    const len = Math.hypot(dx, dy), step = SPEED * dt / len * (keys.has('ShiftLeft') || keys.has('ShiftRight') ? 1.7 : 1) * (has('sneakers') ? 4 / 3 : 1);
    dx *= step; dy *= step;
    if (!blocked(me.x + dx, me.y)) me.x += dx;
    if (!blocked(me.x, me.y + dy)) me.y += dy;
    me.up = ay < 0;
  }
  const near = () => {
    const at = (p, r = REACH) => Math.hypot(me.x - p[0], me.y - p[1]) < r;
    if (inside()) { const f = room.spots.find(f => at(f.at, 14)); return f ? { kind: 'room', f } : null; }
    const v = city.vaults.find(v => at(v.house.door));
    if (v) return { kind: 'person', v };
    // anywhere on the lot counts, not just its front door
    const p = city.plots.find(p => at(p.door) || (me.x > p.x - 4 && me.x < p.x + p.size + 4 && me.y > p.y - 4 && me.y < p.y + p.size + 4));
    if (p) return { kind: p.key === me.homeKey ? 'home' : 'plot', p };
    for (const s of STORES) if (at(door(s), REACH + 4)) return s.market ? { kind: 'market', view: 'buy', s } : { kind: 'store', s };
    const ch = city.chests.find(c => at([c.x, c.y], REACH - 6));
    if (ch) return { kind: 'chest', ch };
    if (at(city.beacon, REACH + 6)) return { kind: 'council', who: null };
    if (city.quarter) {
      const i = [0, 1, 2, 3].find(i => at(bannerAt(i), 15));
      if (i !== undefined) return { kind: 'crew', i };
    }
    if (city.quarter && at([city.quarter[0], city.quarter[1] - 4], 62)) return { kind: 'quarter' };
    return null;
  };
  const door = s => { const [x, y] = gx(...SPOT[s.key].c); return [x, y + 26]; };

  // ---------- chests: coins lying around town, gold ones need a lockpick ----------
  function spawnChest() {
    for (let i = 0; i < 40; i++) {
      const [x, y] = gx(60 + Math.random() * (W - 120), 80 + Math.random() * (H - 120));
      if (blocked(x, y) || (city.quarter && Math.hypot(city.quarter[0] - x, city.quarter[1] - y) < 75) || city.chests.some(c => Math.hypot(c.x - x, c.y - y) < 120)) continue;
      return city.chests.push({ x, y, gold: Math.random() < 0.25 });
    }
  }
  const nearestChest = () => city.chests.slice().sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y))[0];
  function openChest(ch) {
    if (ch.gold && !has('lockpick')) { pop('LOCKED', '!#ff3b4f'); return log('a gold chest · it needs a <b>LOCKPICK</b> from the tool depot', 'dim'); }
    city.chests.splice(city.chests.indexOf(ch), 1);
    const coins = ch.gold ? 0.3 + Math.random() * 0.9 : 0.03 + Math.random() * 0.15;
    const loot = GEAR.filter(g => g.id !== 'crown' && !me.gear.has(g.id)), drop = loot.length && Math.random() < (ch.gold ? 0.3 : 0.08) ? pick(loot) : null;
    me.wallet += coins; me.stats.chests++;
    if (drop) me.gear.add(drop.id);
    pop('+' + sol(coins), '!#ffd95a'); gain(ch.gold ? 8 : 3);
    log(`you opened a ${ch.gold ? 'gold ' : ''}chest · +${sol(coins)}${drop ? ` and a <b>${drop.name}</b>` : ''}`, ch.gold ? 'gold' : 'green');
    hud();
  }

  // ---------- pings ----------
  function ping(x, y, label) { if (inside()) return log('you are inside · step out to ping', 'dim'); me.ping = { x, y, label }; log(`ping dropped · ${label}`, 'dim'); }
  const dist = p => Math.hypot(p.door[0] - me.x, p.door[1] - me.y);
  const freeLot = how => city.plots.filter(p => !me.lots[p.key]).sort(how === 'cheap' ? (a, b) => a.price - b.price : (a, b) => dist(a) - dist(b))[0];
  async function pingHome() {
    if (!me.homeKey) {
      const p = freeLot('near');
      if (!p) return log('no home yet, and every lot in this city is sold', 'dim');
      log('no home yet · pinging the nearest lot for sale', 'dim');
      return ping(...p.door, `${p.label.toLowerCase()} lot · ${sol(ask(p))}`);
    }
    const c = cityOf(me.homeKey);
    if (c !== city) { log(`home is in <b>${c.name}</b> · taking the train`, 'dim'); await travel(c); }
    ping(...city.plots.find(p => p.key === me.homeKey).door, 'home');
  }
  $('mini').addEventListener('click', e => {
    const r = e.currentTarget.getBoundingClientRect(), k = MAPW / W;
    const [x, y] = gx((e.clientX - r.left) * MAPW / r.width / k, (e.clientY - r.top) * MAPW / r.width / k);
    ping(x, y, 'map');
  });
  $('pinghome').addEventListener('click', e => { e.currentTarget.blur(); pingHome(); });
  function bigMap(on = !$('p-map').classList.contains('big')) { $('p-map').classList.toggle('big', on); $('mapbig').textContent = on ? 'SMALL' : 'BIG'; }
  $('mapbig').addEventListener('click', e => { e.currentTarget.blur(); bigMap(); });
  // a tap anywhere in the world (not on a box, the dock or the map) closes whatever is open
  document.addEventListener('pointerdown', e => {
    if (e.target.closest('#sheet, .pop, .dock, .map, .chip, #hud, #ticker, input')) return;
    if (sheet) close();
    document.querySelectorAll('.pop.open').forEach(p => togglePop(p.id));
    bigMap(false);
  });

  document.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'touch' || sheet || busy || inside() || e.target.closest('#sheet, .pop, .dock, .map, .chip, #hud, #ticker, #prompt, #hint, input, button')) return;
    const r = world.getBoundingClientRect(), [x, y] = gx((e.clientX - r.left) / ZOOM, (e.clientY - r.top) / ZOOM);
    if (!blocked(x, y)) walkTo = { x, y };
  });
  $('prompt').addEventListener('click', () => {
    const n = near(); if (!n || sheet) return;
    if (n.kind === 'chest') return openChest(n.ch);
    if (n.kind === 'room') return roomAct(n.f);
    open(n);
  });

  // ---------- world chat (simulated: the other runners are bots until there is a server) ----------
  const talkers = () => [...city.owners, ...LOCALS, 'PIXELPAT', 'ZER0DAY', 'CIPHERKAT', 'L1NT', 'MOSSBYTE'];
  function chat(name, str, cls = '') {
    const ul = $('chat');
    ul.insertAdjacentHTML('beforeend', `<li class="${cls}"><b${cls === 'ai' ? ` data-ai="${esc(name)}" title="AI · click for profile"` : ''}>${esc(name)}</b>${esc(str)}</li>`);
    while (ul.children.length > 50) ul.firstChild.remove();
    ul.scrollTop = ul.scrollHeight;
    if ($('p-chat').classList.contains('open')) return;
    // chat closed: a dot on the dock, and the line floats by above it for a few seconds
    if (cls !== 'me') document.querySelector('[data-pop="p-chat"]').classList.add('new');
    const t = $('ticker');
    t.innerHTML = `<b>${esc(name)}</b>${esc(str)}`; t.classList.remove('gone');
    clearTimeout(t.off); t.off = setTimeout(() => t.classList.add('gone'), 5000);
  }
  // the AI council: five agents vote every few hours on what changes here; their latest round plays in chat, one line at a time
  const ROUNDS = typeof COUNCIL !== 'undefined' ? COUNCIL : [];
  // in chat they go by their names alone; clicking a name opens a profile that says plainly it is an AI
  const MEMBERS = {
    LUMEN: ['light, colour, the city at each hour', 'does this make the screen calmer or louder?'],
    GRAIN: ['pixel craft and the art', 'is every pixel on the grid and in the palette?'],
    TIDE: ['game feel, motion, small delights', 'would anyone notice if we cut it?'],
    LEDGER: ['fairness, honesty, the rules', 'does this mislead anyone or break a rule?'],
    THREAD: ['players, chat, the first five minutes', 'would a new player get it without reading?'],
  };
  const aiName = w => String(w).replace(/^agent\s*\d+\s*·\s*/i, '').replace(/\s*·\s*ai$/i, '').toUpperCase().replace(/[^A-Z0-9 ]/g, '').trim().slice(0, 16) || 'COUNCIL';
  $('chat').addEventListener('click', e => { const b = e.target.closest('b[data-ai]'); if (b) open({ kind: 'council', who: b.dataset.ai }); });
  const councilQ = (ROUNDS[ROUNDS.length - 1]?.lines || []).slice();
  let nextCouncil = 6;
  // live: the council writes live.json while a round happens. Open games poll it, so the talk shows up as it is said,
  // and when the round ships a quiet button offers the new build.
  const built = ROUNDS.at(-1)?.n || 0, heard = {};
  const spoke = {}, liveNow = { on: false, flare: -99 };   // the beacon: who spoke when, whether a round is running, when one shipped
  function hearLive(j) {
    if (!j || !Array.isArray(j.lines) || (j.round | 0) < built) return;
    const n = j.round | 0;
    if (heard[n] == null) heard[n] = n === built ? j.lines.length : 0;   // a round already baked in is already playing
    for (const l of j.lines.slice(heard[n])) if (l && l.who && l.text) councilQ.push({ who: String(l.who), text: String(l.text).slice(0, 160) });
    heard[n] = j.lines.length;
    const on = n > built && j.phase && j.phase !== 'shipped';
    if (j.shipped && n > built && liveNow.on) liveNow.flare = clock;
    liveNow.on = !!on;
    if (j.shipped && n > built) { const b = $('fresh'); b.textContent = `THE COUNCIL SHIPPED ROUND ${n} · SEE IT`; b.hidden = false; }
  }
  $('fresh').onclick = () => location.reload();
  const LIVE = ['live.json', 'https://raw.githubusercontent.com/solanadev1/heuristic/main/live.json'];
  async function pollLive() {
    for (const u of LIVE) { try { const r = await fetch(`${u}?t=${Date.now()}`, { cache: 'no-store' }); if (r.ok) return hearLive(await r.json()); } catch {} }
  }
  if (location.protocol.startsWith('http')) { pollLive(); setInterval(pollLive, 15000); }
  // ambient chatter: a big pool, random openers and endings, and nothing repeats until 40 other lines have gone by
  const rich = () => city.vaults.slice().sort((a, b) => b.owner.stake - a.owner.stake)[0];
  const who = () => pick(talkers()).toLowerCase();
  const LINES = [
    () => { const v = rich(); return v ? `${v.owner.name.toLowerCase()} is sitting on ${v.owner.stake.toFixed(0)} coins rn, wtf` : 'nobody in here has a damn coin lol'; },
    () => `${pick(CITIES).name.toLowerCase()} has the best vibes, not even close`,
    () => `${pick(CITIES).name.toLowerCase()} is overrated as hell`,
    () => { const l = city.plots.find(p => p.prime); return l ? `downtown lots are ${l.price.toFixed(0)} coins now. ${l.price.toFixed(0)}!!` : 'downtown is stupid expensive'; },
    () => `${who()} owes me 5 coins and pretends not to see me`,
    () => `has anyone seen ${who()}'s house. holy shit`,
    () => `${who()} just outbid me on a lot, unreal`,
    () => `${who()} keeps dancing at the fountain, someone stop them`,
    'bought a lot downtown before it went up lmao',
    'sweet spot round 7 and my hands are shaking',
    'missed sweet spot by one tick. one. damn tick',
    'code crack on the first try, im a genius',
    'code crack took me 6 tries, dont talk to me',
    'who has the golden hood. flex check',
    'anyone selling a lot near the bank',
    'tower gang where you at',
    'gold trim on the house, ya im rich now',
    'gm',
    'gm gm',
    'gn, rent better pay out while i sleep',
    'the market has some wild listings today',
    'who listed sneakers for 900 coins. are you ok',
    'saw a lambo parked by a mansion, who owns that',
    'outskirts lots are cheap, downtown is insane',
    'put a fountain on my lot, rent went up 10%',
    'posted a bounty and nobody took it. cowards',
    'arcade money adds up fast ngl',
    'painted my place black, so clean',
    'my 20% down lot is finally paid off. free at last',
    'never buy at 20% down when broke. learned that the hard way',
    'sold a lot at 80%, still made bank because it went up',
    'just went broke. fully broke. 0 coins',
    'back from broke, slowly',
    'this rent check is pathetic lol',
    'why is my neighbour building a tower right next to me, wtf',
    'my house blocks the sunset now, sorry not sorry',
    'the night lights here go so hard',
    'anyone wanna trade hoods',
    'whoever parked on my lawn, i see you',
    'is it just me or is the bank guy judging me',
    'hot take: the outskirts are better than downtown',
    'downtown or bust',
    'friend me, i give good tips',
    'rate my outfit 1-10, be honest',
    'my lot went up 30% this week and i did nothing lmao',
    'the corner shop guy needs a raise',
    'leaderboard is rigged (it isnt im just bad)',
    'lost a bet with myself',
    'brb rent collecting',
    'ok which one of you bought the lot i was saving for',
    'i swear the fountain music never stops',
    'this place is way too addictive',
    'ugh',
    'bro',
  ];
  const OPEN = ['', '', '', '', 'ngl ', 'bro ', 'honestly ', 'ok ', 'damn, ', 'lmao ', 'yo '];
  const END = ['', '', '', '', '', ' lol', ' fr', ' lmao', ' ffs', ' smh', ' 💀'];
  const recent = [];
  function chatLine(list, dress) {
    let s = '';
    for (let i = 0; i < 30; i++) { const x = pick(list); s = typeof x === 'function' ? x() : x; if (!recent.includes(s)) break; }
    recent.push(s); if (recent.length > 40) recent.shift();
    return dress && s.length > 4 ? pick(OPEN) + s + pick(END) : s;
  }
  const REPLY = [
    [/\b(hi|hey|gm|yo|hello|sup)\b/i, ['gm', 'yo', 'gm gm', 'welcome in', 'sup', 'hey hey', 'oh look who showed up']],
    [/help|how|what do|money|earn/i, ['games tab (G) pays out every time', 'buy a lot early, it goes up every day', 'build on a lot and it pays rent', 'bounties in the market, easy coins', 'dont sell too early, damn rookies always do']],
    [/game|arcade|sweet|code|crack/i, ['sweet spot: dont get greedy', 'code crack in 4 tries pays the most', 'my best sweet spot is 9', 'sweet spot is pure pain', 'code crack is easy, sweet spot is hell']],
    [/plot|land|lot|build|home|house|tower|villa/i, ['downtown lots cost the most, outskirts are cheap', 'buy a lot, build on it, it pays rent', 'MY HOME tab (B) is where you flex', '20% down if youre broke, just pay it off', 'build a tower, its worth it']],
    [/market|sell|bount|list|trade/i, ['MARKET (K) is free to list on, no cut', 'post a bounty and someone takes it', 'market prices are wild today', 'list it cheap and it sells in like a minute']],
    [/rent|decor|estate|landlord|portfolio/i, ['LAND tab (L) shows all your lots and rent', 'every decor piece adds 10% rent', 'i flip outskirts lots, buy cheap, build, sell', 'rent is slow but it adds up']],
    [/lambo|mansion/i, ['mansions get the lambo out front', 'mansions have the best driveways', 'one day ill have a damn lambo']],
    [/level|xp|lvl/i, ['bounties give good xp', 'code crack is quick xp', 'levels dont lock anything, just flex']],
    [/\b(gg|nice|lol|lmao|w)\b/i, ['gg', 'lmao', 'W', 'real', 'huge', 'lets goo']],
    [/ping|map|lost|where/i, ['click the minimap to drop a ping', 'ping home is right on the map', 'Z makes the map big']],
    [/neon|sunset|frost|travel|city/i, ['travel tab (M) takes you between cities', 'frost peak at night is unreal', 'sunset strip has the best views', 'neon downtown costs a damn fortune']],
    [/real|money|cash|withdraw|sol/i, ['coins are play money, nothing real in here', 'the wallet is devnet only for now']],
    [/fuck|shit|damn|wtf|hell/i, ['language lol', 'mood', 'real', 'same tbh', 'lmaooo']],
  ];
  function say() {
    const box = $('say'), str = box.value.trim().slice(0, 120);
    box.value = ''; box.blur();
    if (!str) return;
    chat(me.tag, str, 'me');
    const hit = REPLY.find(([re]) => re.test(str));
    if (hit || Math.random() < 0.5) setTimeout(() => chat(pick(talkers()), chatLine(hit ? hit[1] : ['real', 'fr', 'lol', 'say less', 'true', 'facts', 'hm', 'ok and', 'wild', 'no way'])), 900 + Math.random() * 1600);
  }

  // ---------- sheets: the doors you walk up to, and the tabs along the top ----------
  let sheet = null, note = '', shown = '', pinGame = null;
  const panelEl = $('sheet');
  function open(target) {
    sheet = target; note = ''; shown = ''; secret = ''; render(); panelEl.hidden = false; tabs();
  }
  function close() { sheet = null; secret = ''; panelEl.hidden = true; tabs(); }
  const tabs = () => document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.pop ? $(b.dataset.pop).classList.contains('open') : !!sheet && sheet.kind === b.dataset.tab));
  const toggleTab = kind => sheet && sheet.kind === kind ? close() : open({ kind, tab: true, view: 'list' });
  // chat, the leaderboard and the news are small pop-ups the dock opens and closes; the world stays clear otherwise
  function togglePop(id) {
    const on = $(id).classList.toggle('open');
    if (id === 'p-chat' && on) { document.querySelector('[data-pop="p-chat"]').classList.remove('new'); $('chat').scrollTop = 1e9; }
    tabs(); saveUi();
  }
  $('tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { b.blur(); b.dataset.pop ? togglePop(b.dataset.pop) : toggleTab(b.dataset.tab); } });
  // rebuilt only when the text changes, so a button never vanishes under a click and typing survives
  function render() {
    if (!sheet) return;
    const html = sheetHtml();
    if (html === shown) return;
    const f = document.activeElement, focus = panelEl.contains(f) && f.id, vals = {};
    panelEl.querySelectorAll('input').forEach(i => vals[i.id] = i.value);
    panelEl.innerHTML = shown = html;
    if (panelEl.querySelector('.sweet i')) sweptAt = performance.now();
    for (const [id, v] of Object.entries(vals)) if ($(id)) $(id).value = v;
    if (focus && $(focus)) $(focus).focus();
  }
  const row =(left = '') => `<div class="row">${left}<span class="note">${note}</span><button data-act="close">CLOSE · ESC</button></div>`;
  // money is the only gate: jumping to a bigger building pays for every tier you skip
  const jump = (l, i) => TIERS.slice(l.tier + 1, i + 1).reduce((a, t) => a + t.price, 0);

  function sheetHtml() {
    cards.clear();
    const body = sheetBody(), z = sheet.zoom && cards.get(sheet.zoom);
    if (!z) sheet.zoom = null;
    return z ? zoomHtml(z) : body;
  }
  const head = t => `<div class="head"><span class="kicker">${t}</span><span class="wal">${sol(me.wallet)}</span></div>`;
  function sheetBody() {
    const k = sheet.kind;
    if (k === 'person') {
      const v = sheet.v, o = v.owner, pal = me.friends.has(o.name), home = TIERS[v.house.mansion ? 4 : 1];
      return `
        <div class="who">${img('who:' + v.look + '|' + v.gear.join(','), 72)}<div>
        <div class="kicker">${o.name} · LIVES IN ${city.name}${pal ? ' · YOUR FRIEND' : ''}</div>
        <div class="stake">${sol(o.wallet + o.stake + home.price)}</div>
        <div class="dim">net worth</div></div></div>
        <div class="grid4">
          <div><span>PROPERTIES</span><b>1</b></div><div><span>HOME</span><b>${home.name}</b></div>
          <div><span>OUTFIT</span><b>${SKINS.find(s => s.id === v.look)?.name || 'CLASSIC'}</b></div><div><span>CITY</span><b>${city.name}</b></div>
        </div>
        ${row(`<button data-act="talkto">CHAT</button> <button data-act="friend">${pal ? 'UNFRIEND' : 'ADD FRIEND'}</button>`)}`;
    }
    if (k === 'crew') {
      const [nm, col, who] = crewInfo(sheet.i), ne = nextEvent(), kind = who === true ? 'mine' : who === 'invite' ? 'invite' : who === false ? 'open' : 'ai';
      const text = { ai: `an AI crew. it is run by the city's AI residents, not by people. it ${CREWBLURB[sheet.i - 1]}.`,
        mine: 'your crew. only you can see this banner for now: there is no server yet, so no other human can join. you can still send a friend the invite link.',
        invite: 'a crew a friend invited you to. anyone can make an invite link, nobody has checked it, and it carries only a name and a colour. be kind, be careful, and never share a secret key with anyone.',
        open: 'nobody has claimed this banner yet. it is waiting for you.' }[kind];
      return `
        <div class="kicker">THE QUARTER · ${city.name} · CREW BOARD</div>
        <div class="stake" style="color:${col}">${esc(nm)}</div>
        <div class="dim">${text} play coins only, devnet, no money.</div>
        <div class="grid4">
          <div><span>RUN BY</span><b>${{ ai: 'AI RESIDENTS', mine: 'YOU', invite: 'NOT VERIFIED', open: 'NOBODY YET' }[kind]}</b></div><div><span>YOUR STAMPS</span><b>${me.stamps.size} OF ${CITIES.length}</b></div>
          <div><span>ON NOW</span><b>${eventNow()}</b></div><div><span>NEXT</span><b>${ne.name} IN ${ne.mins} MIN</b></div>
        </div>
        <div class="dim">no scores and no rankings. a crew is just a place to belong.</div>
        ${row(kind === 'ai' ? '' : `<button data-act="qopen">${kind === 'mine' ? 'CHANGE YOUR BANNER' : 'CLAIM A BANNER OF YOUR OWN · FREE'}</button>${kind === 'mine' ? '<button data-act="qcopy">COPY INVITE LINK</button>' : ''}`)}`;
    }
    if (k === 'quarter') {
      const e = eventNow(), bc = sheet.bc || me.crew?.col || BANNERS[2];
      return `
        <div class="kicker">THE QUARTER · ${city.name}</div>
        <div class="stake">${e} TONIGHT</div>
        <div class="dim">a district for communities: a stage, a plaza and a banner for every crew. the crowd here is AI residents, not players, and there is no server yet, so you are the only human. play coins, devnet only.</div>
        <div class="grid4">
          <div><span>GLOW</span><b>${Math.round((city.glow || 0) * 100)}%</b></div><div><span>PASSPORT</span><b>${me.stamps.size} / ${CITIES.length}</b></div>
          <div><span>STAMPS</span><b>${CITIES.map(c => me.stamps.has(c.id) ? c.name.split(' ')[0] : '·').join(' ')}</b></div><div><span>YOUR CREW</span><b>${me.crew ? esc(me.crew.name) : 'NONE YET'}</b></div>
        </div>
        <div class="row" style="gap:14px;justify-content:center">${CITIES.map(c => { const got = me.stamps.has(c.id); return `<div style="text-align:center"><img data-stamp="${c.id}" data-got="${got ? 1 : 0}" src="${stampPic(c, got)}" style="width:72px;height:72px;image-rendering:pixelated"><div class="dim">${c.name}</div><div class="dim">${got ? 'STAMPED' : 'NOT YET'}</div></div>`; }).join('')}</div>
        <div class="dim" style="text-align:center">${callIn() ? `CURTAIN CALL IN ${callIn()} MIN · THE LAST MINUTE OF EVERY HOUR` : 'CURTAIN CALL IS ON NOW'}</div>
        <div class="row" style="justify-content:center;gap:10px"><span class="dim">I WAS THERE · ${me.nights.length} ${me.nights.length === 1 ? 'NIGHT' : 'NIGHTS'}</span></div>
        ${me.nights.length ? `<div class="row" style="justify-content:center;gap:8px;flex-wrap:wrap" id="nshelf">${nightShelf()}</div>` : ''}
        <div class="dim">glow fills while someone stands at the stage. stamps come free when you walk into a quarter. a full passport pays ${sol(0.5)} once.</div>
        <div class="row" style="flex-wrap:wrap;justify-content:flex-start"><input id="dn" maxlength="14" placeholder="NAME YOUR CREW" value="${me.crew ? esc(me.crew.name) : ''}" style="flex:1 1 150px;min-width:130px;max-width:220px">${BANNERS.map(c => `<button data-bc="${c}" style="padding:7px 5px;border-left:8px solid ${c};${c === bc ? 'border-color:#fff' : ''}">&nbsp;</button>`).join('')}<button data-act="qclaim">${me.crew ? 'UPDATE BANNER' : 'CLAIM A BANNER · FREE'}</button>${me.crew ? '<button data-act="qcopy">COPY INVITE LINK</button>' : ''}<span></span></div>
        ${row('<button data-act="tour">TAKE THE TOUR AGAIN</button><button data-act="folio">MY THINGS</button>')}`;
    }
    if (k === 'council' && !sheet.who) {
      const r = ROUNDS.at(-1);
      return `
        <div class="kicker">THE COUNCIL · FIVE AIS</div>
        <div class="stake">${liveNow.on ? 'A ROUND IS HAPPENING NOW' : 'THE LAST ROUND'}</div>
        <div class="dim">five AI agents (LUMEN, GRAIN, TIDE, LEDGER, THREAD) run this city. every 3 hours they vote on one change and ship it. a devnet experiment: play coins, no real money. each lamp lights when its agent speaks.</div>
        ${r ? `<div class="grid4"><div><span>ROUNDS SHIPPED</span><b>${ROUNDS.length}</b></div><div><span>LATEST</span><b>${esc(r.decided)}</b></div></div>
        <div class="dim">${r.lines.slice(-4).map(l => `<b>${esc(aiName(l.who))}</b> ${esc(l.text)}`).join('<br>')}</div>` : ''}
        ${row()}`;
    }
    if (k === 'council') {
      const m = MEMBERS[sheet.who];
      return `
        <div class="kicker">${sheet.who} · AI</div>
        <div class="stake">AI AGENT</div>
        <div class="dim">${m ? 'one of the five AIs on the council that runs this city. every 3 hours they vote on one change, build it and ship it. not a person.' : 'an AI, not a person.'}</div>
        ${m ? `<div class="grid4">
          <div><span>KIND</span><b>AI</b></div><div><span>ROUNDS SHIPPED</span><b>${ROUNDS.length}</b></div>
          <div><span>EYE FOR</span><b>${m[0]}</b></div><div><span>ALWAYS ASKS</span><b>${m[1]}</b></div>
        </div>` : ''}
        ${row()}`;
    }
    if (k === 'store') return `
        ${head(`${sheet.s.name} · NEW, FIXED PRICES`)}
        ${sheet.s.sells.map(shelf).join('')}
        <div class="dim">brand new from the store. players sell used ones for less at the MARKET (K).</div>
        ${row()}`;
    if (k === 'home') {
      const h = homeOf();
      return `
        <div class="who">${img(lotPic(h), 64)}<div>
        <div class="kicker">YOUR HOME · ${city.name} · ${sheet.p.label}</div>
        <div class="stake">${homeTier()}</div></div></div>
        <div class="dim">pays ${sol(rentOf(h))} a minute · worth ${sol(lotValue(h))}${h.owe ? ` · still owes ${sol(h.owe)}` : ''}</div>
        <div class="moves">
          ${TIERS[h.tier] ? `<button data-act="inside" class="ic">${img(lotPic(h), 36)}<span>GO INSIDE · CHILL</span></button>` : ''}
          <button data-act="build" class="ic">${img(lotPic(h), 36)}<span>BUILD AND DECORATE →</span></button>
          <button data-act="sellhome" class="ic">${img('art:LUCKY COIN', 36)}<span>SELL NOW · ${sol(sellFor(h))}</span></button>
          ${me.stake > 0.01 ? `<button data-act="withdraw" class="ic">${img('art:LUCKY COIN', 36)}<span>MOVE ${sol(me.stake)} FROM THE OLD VAULT TO YOUR WALLET</span></button>` : ''}
        </div>
        ${row()}`;
    }
    if (k === 'plot') {
      const p = sheet.p, st = me.lots[p.key];
      if (!st) return `
        <div class="who">${img('art:~land', 64)}<div>
        <div class="kicker">${city.name} · LOT ${p.n} · ${p.label}</div>
        <div class="stake">${sol(ask(p))}</div></div></div>
        <div class="live">up ${Math.round((rise(p) - 1) * 100)}% since launch · rises ${Math.round(1 + 4 * p.close)}% a day</div>
        <div class="dim">${p.size}×${p.size}. bigger and closer to the stores costs more and climbs faster. build on it and it pays rent every minute.${me.homeKey ? '' : ' your first lot becomes your home.'}</div>
        ${row(`<button data-act="buylot">BUY · ${sol(ask(p))}</button> <button data-act="buydown" title="the rest comes out of this lot's rent, or out of the sale if you sell">${DOWN * 100}% DOWN · ${sol(ask(p) * DOWN)}</button>`)}`;
      return `
        <div class="kicker">${city.name} · YOUR LOT ${p.n} · ${p.label}</div>
        <div class="stake">${nameOf(st)}</div>
        <div class="dim">${st.trade ? tradeLine(st) : st.tier < 0 ? 'nothing here yet. put something up and it starts paying rent.' : `pays ${sol(rentOf(st))} a minute in rent. every decor piece adds 10%.`}</div>
        ${st.trade ? row(`<button data-act="tend" ${Date.now() - (st.tend || 0) < TEND_MS ? 'disabled' : ''}>${st.trade === 'farm' ? 'HARVEST AND TEND' : 'TEND THIS LOT'}</button>`) : ''}
        ${builder(st, true)}
        ${st.trade ? '' : row(`<button data-act="makehome">MAKE THIS HOME</button>`)}`;
    }
    if (k === 'build') {
      const st = homeOf(), land = Object.entries(me.lots);
      if (!st) {
        const sale = city.plots.filter(p => !me.lots[p.key]).sort((a, b) => a.price - b.price);
        return `
        <div class="kicker">MY HOME</div>
        <div class="stake">NO HOME YET</div>
        <h4>FOR SALE IN ${city.name}</h4>
        ${sale.map(p => `<div class="row"><span>${img('art:~land', 24)} LOT ${p.n} · ${p.label} · ${sol(ask(p))}</span><button data-lot="${p.key}">PING</button></div>`).join('') || '<div class="dim">every lot here is sold</div>'}
        ${row(`<button data-act="pingcheap">PING CHEAPEST</button><button data-act="pinglot">PING NEAREST</button>`)}`;
      }
      return `
        <div class="kicker">MY HOME · ${cityOf(me.homeKey).name} · LOT ${st.n}</div>
        <div class="stake">${homeTier()}</div>
        <div class="dim">${st.label} · worth ${sol(lotValue(st))} · everyone walking past sees it, and it counts toward your rank.</div>
        ${builder(st)}
        <h4>YOUR LAND</h4>
        ${land.map(([key, l]) => `<div class="row"><span>${img(lotPic(l), 24)} ${cityOf(key).name} · LOT ${l.n} · ${nameOf(l)}${key === me.homeKey ? ' · HOME' : ''}</span>${cityOf(key) === city ? `<button data-lot="${key}">PING</button>` : '<span class="dim">ANOTHER CITY</span>'}</div>`).join('')}
        ${row(`<button data-act="pinghome">PING HOME</button><button data-act="pinglot">PING A LOT FOR SALE</button>`)}`;
    }
    if (k === 'folio') return folioHtml();
    if (k === 'inv') {
      const land = Object.entries(me.lots);
      return `
        ${head('INVENTORY')}
        <h4>OUTFITS</h4>
        <div class="cards">${[{ id: 'you', name: 'RUNNER GREEN', g: '#14f195' }, ...SKINS.filter(s => me.skins.has(s.id))].map(s => card({ key: 'w:' + s.id, pic: 'skin:' + s.id, col: s.g, cat: 'OUTFIT', name: s.name, sub: me.look === s.id ? 'WEARING' : '', tag: '',
          btn: `<button data-wear="${s.id}" ${me.look === s.id ? 'disabled' : ''}>${me.look === s.id ? 'WORN' : 'WEAR'}</button>` })).join('')}</div>
        <h4>TOOLS</h4>
        <div class="cards">${KIT.filter(t => has(t.id)).map(t => card({ key: 't:' + t.id, pic: 'art:' + t.id, col: ART[t.id][0], cat: 'TOOL', name: t.name, sub: t.says, says: t.says, tag: '', btn: '' })).join('') || '<div class="dim">no tools yet · the corner shop and the tool depot sell them</div>'}</div>
        <h4>GEAR</h4>
        <div class="cards">${GEAR.filter(g => me.gear.has(g.id)).map(gearCard).join('') || '<div class="dim">none yet · the outfitter and the tool depot sell gear</div>'}</div>
        ${me.extras.length ? `<h4>OTHER STUFF</h4><div class="cards">${me.extras.map((x, n) => card({ key: 'x:' + n, ...look(x), name: x.name, sub: x.says, says: x.says, tag: '', btn: '' })).join('')}</div>` : ''}
        <h4>PROPERTY</h4>
        <div class="tiles">${land.map(([key, st]) => `<div class="tile">${img(lotPic(st), 44)}<b>${key === me.homeKey ? 'HOME' : 'LOT ' + st.n}</b><em>${nameOf(st)}</em><span class="note">${cityOf(key).name}</span></div>`).join('') || '<span class="dim">no land yet · open LAND to buy a lot</span>'}</div>
        <h4>BADGES</h4>
        <div>${badges().map(b => `<span class="badge">${img('art:~medal', 24)}${b}</span>`).join('') || '<span class="dim">none yet</span>'}</div>
        ${row('<button data-act="folio">MY THINGS · WORTH AND SELL</button>')}`;
    }
    if (k === 'profile') {
      const L = lvl(), into = me.xp - need(L), span = need(L + 1) - need(L), s = me.stats;
      return `
        <div class="who">${img('who:' + me.look + '|' + [...me.wear].join(','), 72)}<div>
        <div class="kicker">PROFILE</div>
        <div class="row"><input id="tag" maxlength="12" value="${esc(me.tag)}" style="max-width:180px"><button data-act="rename">SET NAME</button><span></span></div></div></div>
        <div class="stake" style="color:var(--violet)">LVL ${L}</div>
        <div class="xp"><i style="width:${into / span * 100}%"></i></div>
        <div class="dim">${into} / ${span} XP to level ${L + 1} · net worth ${sol(worth())} · rank #${rank()} in ${city.name}</div>
        <div class="grid4">
          <div><span>LOTS OWNED</span><b>${Object.keys(me.lots).length}</b></div><div><span>FRIENDS</span><b>${me.friends.size}</b></div>
          <div><span>GAMES PLAYED</span><b>${s.games}</b></div><div><span>BEST SWEET SPOT</span><b>${s.best}</b></div>
          <div><span>HOME</span><b>${homeTier()}</b></div><div><span>CITIES SEEN</span><b>${me.seen.size} / 3</b></div>
        </div>
        <h4>BADGES</h4>
        <div>${badges().map(b => `<span class="badge">${img('art:~medal', 24)}${b}</span>`).join('') || '<span class="dim">none yet</span>'}</div>
        <div class="row"><span class="dim">everything you own, in play coins</span><button data-act="folio">MY THINGS</button></div>
        <h4>WALLET · SOLANA DEVNET</h4>
        ${acct ? `<div class="row"><code>${acct.address}</code><button data-act="copy">COPY</button></div>
        <div class="dim">a real devnet keypair made in this browser when you signed up. the secret key is locked with your passphrase and never leaves this device. devnet only: it holds no real money, and your coins are play money that stay in the game, not on chain.</div>
        ${secret ? `<pre style="white-space:pre-wrap;word-break:break-all">${secret}</pre><div class="bad">never share this. anyone who has it controls the wallet. close the profile to hide it.</div>`
          : `<div class="row"><input id="rp" type="password" placeholder="passphrase" style="max-width:180px"><button data-act="reveal">SHOW SECRET KEY</button><span></span></div>`}`
        : `<div class="row"><span class="dim">no wallet yet</span><button data-act="opensignup">CREATE ONE</button></div>`}
        ${row()}`;
    }
    if (k === 'signup') return `
        <div class="kicker">SIGN UP</div>
        <div class="stake">GET A WALLET</div>
        <div class="dim">pick a name and a passphrase. you get a real solana <b>devnet</b> wallet, made right here in your browser. the secret key is locked with your passphrase and stays on this device: nothing is sent anywhere. devnet only, so no real money. the coins you earn in town are play money and stay in the game.</div>
        <div class="row"><input id="sun" maxlength="12" placeholder="name" style="max-width:130px"><input id="sup" type="password" placeholder="passphrase, 8+ characters" style="max-width:210px"><span></span></div>
        <div class="dim">lose the passphrase and the key cannot be shown again. there is no reset.</div>
        ${row(`<button data-act="signup">CREATE WALLET</button>`)}`;
    if (k === 'market') return marketHtml();
    if (k === 'estate') return estateHtml();
    if (k === 'travel') return `
        <div class="kicker">TRAVEL</div>
        <div class="dim">three cities, one runner. each has its own people, its own lots and the same four stores. the train is free.</div>
        <div class="moves">${CITIES.map(c => `<button data-city="${c.id}" class="ic" ${c === city ? 'disabled' : ''}>${img('art:~' + c.id, 44)}<span><b>${c.name}</b><br><span class="note">${c === city ? 'YOU ARE HERE' : c.vibe}</span></span></button>`).join('')}</div>
        ${row()}`;
    return gamesHtml();
  }

  // a store's shelves: every thing on its own card
  const gearCard = g => {
    const own = me.gear.has(g.id);
    return card({ key: 'g:' + g.id, pic: 'gear:' + g.id, col: '#ffd95a', cat: 'GEAR', name: g.name, sub: own ? (me.wear.has(g.id) ? 'WEARING' : 'IN YOUR BAG') : '', price: g.price, tag: own ? '' : null,
      btn: `<button data-gear="${g.id}">${!own ? 'BUY' : me.wear.has(g.id) ? 'TAKE OFF' : 'WEAR'}</button>` });
  };
  function shelf(cat) {
    if (cat === 'tools') return `<h4>TOOLS</h4><div class="cards">${KIT.map(t => card({ key: 't:' + t.id, pic: 'art:' + t.id, col: ART[t.id][0], cat: 'TOOL', name: t.name, sub: t.says, says: t.says, price: t.price, tag: has(t.id) ? '' : null,
      btn: `<button data-buy="${t.id}" ${has(t.id) ? 'disabled' : ''}>${has(t.id) ? 'OWNED' : 'BUY'}</button>` })).join('')}</div>`;
    if (cat === 'skins') return `<h4>OUTFITS</h4><div class="cards">${SKINS.map(s => {
      const own = me.skins.has(s.id);
      return card({ key: 's:' + s.id, pic: 'skin:' + s.id, col: s.g, cat: 'OUTFIT', name: s.name, sub: own ? (me.look === s.id ? 'WEARING' : 'IN YOUR CLOSET') : '', price: s.price, tag: own ? '' : null,
        btn: `<button data-skin="${s.id}">${!own ? 'BUY' : me.look === s.id ? 'TAKE OFF' : 'WEAR'}</button>` });
    }).join('')}</div>`;
    return `<h4>GEAR · WEAR AS MANY AS YOU LIKE</h4><div class="cards">${GEAR.map(gearCard).join('')}</div>`;
  }

  // ---------- the market: anyone lists anything, free, no cut (the other traders are bots until there is a server) ----------
  const market = { list: [], bounties: [] };
  let uidN = 0;
  const uid = () => (++uidN).toString(36) + Date.now().toString(36);
  const price = v => { const n = parseFloat(v); return n > 0 && n <= 1000 ? Math.round(n * 100) / 100 : null; };
  const traders = () => [...CITIES.flatMap(c => c.owners), ...LOCALS, 'PIXELPAT', 'ZER0DAY', 'CIPHERKAT', 'L1NT', 'MOSSBYTE'];
  function botList() {
    if (Math.random() < 0.45) { const [name, says] = pick(ODD); market.list.push({ id: uid(), name, says, price: +(0.3 + Math.random() * 2.5).toFixed(2), seller: pick(traders()) }); }
    else { const it = pick(ALL); market.list.push({ id: uid(), name: it.name, says: it.says || it.cat, price: +(it.price * (0.6 + Math.random() * 0.5)).toFixed(2), seller: pick(traders()), item: it.id }); }
    if (market.list.length > 12) market.list.shift();
  }
  function botBounty() {
    const [stat, text, lo, hi, per] = pick(JOBS), n = lo + (Math.random() * (hi - lo + 1) | 0);
    market.bounties.push({ id: uid(), text: text(n), stat, n, reward: +(n * per * (0.8 + Math.random() * 0.6)).toFixed(2), by: pick(traders()) });
    if (market.bounties.length > 6) market.bounties.shift();
  }
  for (let i = 0; i < 6; i++) botList();
  for (let i = 0; i < 3; i++) botBounty();
  const owns = id => { const it = itemOf(id); return it && bag(it.cat).has(id); };
  // what you could list: store things you own and odd things you picked up
  const sellable = () => [...ALL.filter(i => owns(i.id)).map(i => ({ key: 'i:' + i.id, name: i.name, ref: i.price, src: { item: i.id } })),
    ...me.extras.map((x, n) => ({ key: 'x:' + n, name: x.name, ref: 1, src: x }))];
  const CATS = { ALL: 'ALL', TOOL: 'TOOLS', OUTFIT: 'OUTFITS', GEAR: 'GEAR', EXTRA: 'ODDITIES' };
  const owned = l => l.item && owns(l.item);
  const listSpec = l => ({ key: 'l:' + l.id, ...look(l), name: l.name, by: l.seller, says: l.says, price: l.price, tag: owned(l) ? '' : null,
    btn: `<button data-mbuy="${l.id}" ${owned(l) ? 'disabled' : ''}>${owned(l) ? 'OWNED' : 'BUY'}</button>` });
  function featured(c) {
    cards.set(c.key, c);
    return `<div class="feat" style="--c:${c.col}"><div class="info"><div class="kicker">FEATURED · ${c.cat}</div><h2>${esc(c.name)}</h2>
      <span class="by">BY ${esc(c.by)}${c.says ? ' · ' + esc(c.says) : ''}</span><div class="buy"><em>${c.tag ?? sol(c.price)}</em>${c.btn}</div></div>
      <button class="pic" data-zoom="${c.key}" title="look closer">${img(c.pic, 150)}</button></div>`;
  }
  const jobPic = b => 'art:' + ({ chests: '~chest', games: '~play', pins: '~pin' }[b.stat] || '~job');
  function marketHtml() {
    const v = ['sell', 'bounties'].includes(sheet.view) ? sheet.view : 'buy';
    const nav = `<div class="seg">${['buy', 'sell', 'bounties'].map(x => `<button data-view="${x}" class="${x === v ? 'on' : ''}">${x.toUpperCase()}</button>`).join('')}</div>`;
    let body;
    if (v === 'buy') {
      const cat = sheet.cat || 'ALL', list = market.list.filter(l => cat === 'ALL' || look(l).cat === cat);
      const top = market.list.reduce((a, l) => !a || l.price > a.price ? l : a, null);
      body = (top ? featured(listSpec(top)) : '')
        + `<div class="seg">${Object.entries(CATS).map(([k, n]) => `<button data-cat="${k}" class="${k === cat ? 'on' : ''}">${n}</button>`).join('')}</div>`
        + `<div class="cards">${list.map(l => card(listSpec(l))).join('') || '<div class="dim">nothing like that for sale right now</div>'}</div>`;
    } else if (v === 'sell') body = `
        <h4>LIST ANYTHING · FREE, NO CUT</h4>
        <div class="row"><input id="lt" maxlength="24" placeholder="what is it" style="max-width:200px"><input id="lp" maxlength="6" placeholder="price" style="max-width:80px"><button data-act="mlist">LIST IT</button><span></span></div>
        <h4>OR LIST SOMETHING YOU OWN · AT THE PRICE ABOVE, OR ITS USUAL PRICE</h4>
        <div class="cards">${sellable().map(o => card({ key: 'o:' + o.key, ...look(o.src), name: o.name, price: o.ref, btn: `<button data-msell="${o.key}">LIST IT</button>` })).join('') || '<div class="dim">you own nothing to list yet</div>'}</div>
        <h4>YOUR LISTINGS · ${me.listings.length}/8</h4>
        <div class="cards">${me.listings.map(l => card({ key: 'y:' + l.id, ...look(l), name: l.name, by: me.tag, says: l.says, price: l.price, btn: `<button data-mcancel="${l.id}">TAKE DOWN</button>` })).join('') || '<div class="dim">nothing listed</div>'}</div>`;
    else body = `
        <h4>OPEN BOUNTIES</h4>
        ${market.bounties.map(b => `<div class="bounty">${img(jobPic(b), 28)}<span><b>${esc(b.text)}</b><i>POSTED BY ${esc(b.by)}</i></span><em>${sol(b.reward)}</em><button data-mtake="${b.id}" ${me.jobs.length >= 3 ? 'disabled' : ''}>TAKE</button></div>`).join('') || '<div class="dim">no bounties up right now</div>'}
        <h4>YOUR JOBS · ${me.jobs.length}/3</h4>
        ${me.jobs.map(j => `<div class="bounty">${img(jobPic(j), 28)}<span><b>${esc(j.text)}</b><i>${Math.min(j.n, me.stats[j.stat] - j.base)} OF ${j.n} DONE</i></span><em>${sol(j.reward)}</em><button data-mdrop="${j.id}">DROP</button></div>`).join('') || '<div class="dim">take a bounty and finish it to get paid</div>'}
        <h4>POST A BOUNTY · THE REWARD IS HELD UNTIL SOMEONE FINISHES</h4>
        <div class="row"><input id="bt" maxlength="40" placeholder="what do you want done" style="max-width:240px"><input id="br" maxlength="6" placeholder="reward" style="max-width:80px"><button data-act="mpost">POST</button><span></span></div>
        ${me.posted.map(b => `<div class="bounty">${img(jobPic(b), 28)}<span><b>${esc(b.text)}</b><i>${b.taker ? 'TAKEN BY ' + esc(b.taker) : 'OPEN'}</i></span><em>${sol(b.reward)}</em>${b.taker ? '<span></span>' : `<button data-munpost="${b.id}">TAKE DOWN</button>`}</div>`).join('')}`;
    return `
        ${head(`MARKET · FROM PLAYERS`)}
        ${nav}${body}
        <div class="dim">players set the prices · free to list, no cut · the other traders are bots until the game has a server.</div>
        ${row()}`;
  }
  function marketClick(d, act) {
    if (d.mbuy) {
      const l = market.list.find(x => x.id === d.mbuy);
      if (!l || (l.item && owns(l.item)) || !pay(l.price)) return;
      market.list.splice(market.list.indexOf(l), 1);
      if (people[l.seller]) people[l.seller].wallet += l.price;
      if (l.item) bag(itemOf(l.item).cat).add(l.item);
      else me.extras.push({ name: l.name, says: l.says });
      note = `bought ${l.name.toLowerCase()}`;
      log(`you bought <b>${esc(l.name)}</b> from ${esc(l.seller)} · ${sol(l.price)}`, 'green');
      if (l.name === 'CHEST MAP') { const ch = nearestChest(); if (ch) ping(ch.x, ch.y, 'chest'); }
    }
    const full = () => me.listings.length >= 8 && (note = 'eight listings at most');
    if (act === 'mlist' && !full()) {
      const name = ($('lt')?.value || '').trim().slice(0, 24).toUpperCase(), p = price($('lp')?.value);
      if (!name || !p) { note = 'name it and give it a price'; return; }
      me.listings.push({ id: uid(), name, price: p, ref: 1 });
      $('lt').value = $('lp').value = '';
      note = 'listed'; log(`you listed <b>${esc(name)}</b> · ${sol(p)}`, 'dim');
    }
    if (d.msell && !full()) {
      const [kind, id] = d.msell.split(':'), o = sellable().find(x => x.key === d.msell), p = price($('lp')?.value) || o?.ref;
      if (!o) return;
      const l = { id: uid(), name: o.name, price: p, ref: o.ref };
      if (kind === 'i') { bag(itemOf(id).cat).delete(id); me.wear.delete(id); if (me.look === id) me.look = 'you'; l.item = id; }
      if (kind === 'x') Object.assign(l, me.extras.splice(+id, 1)[0], { id: l.id, price: p, ref: 1 });
      me.listings.push(l);
      note = `listed ${o.name.toLowerCase()}`; log(`you listed <b>${esc(o.name)}</b> · ${sol(p)}`, 'dim');
    }
    if (d.mcancel) {
      const l = me.listings.find(x => x.id === d.mcancel);
      me.listings.splice(me.listings.indexOf(l), 1);
      if (l.item) bag(itemOf(l.item).cat).add(l.item);
      else if (l.ref !== 1 || l.says) me.extras.push({ name: l.name, says: l.says });
      note = 'taken down';
    }
    if (d.mtake && me.jobs.length < 3) {
      const b = market.bounties.find(x => x.id === d.mtake);
      market.bounties.splice(market.bounties.indexOf(b), 1);
      me.jobs.push({ ...b, base: me.stats[b.stat] });
      note = 'bounty taken'; log(`you took a bounty from ${esc(b.by)} · ${esc(b.text)} · ${sol(b.reward)}`, 'dim');
    }
    if (d.mdrop) { me.jobs = me.jobs.filter(j => j.id !== d.mdrop); note = 'dropped'; }
    if (act === 'mpost') {
      const text = ($('bt')?.value || '').trim().slice(0, 40), r = price($('br')?.value);
      if (!text || !r) { note = 'say what you want done and set a reward'; return; }
      if (me.posted.length >= 3) { note = 'three bounties at most'; return; }
      if (!pay(r)) return;
      me.posted.push({ id: uid(), text, reward: r, taker: null });
      $('bt').value = $('br').value = '';
      note = 'bounty posted · reward held'; log(`you posted a bounty · ${esc(text)} · ${sol(r)}`, 'dim');
    }
    if (d.munpost) { const b = me.posted.find(x => x.id === d.munpost); me.posted.splice(me.posted.indexOf(b), 1); me.wallet += b.reward; note = 'taken down · reward back'; }
  }
  // bots list, post and buy; your listings sell and your bounties get done
  function marketTick() {
    if (Math.random() < 0.5) botList();
    if (Math.random() < 0.25) botBounty();
    if (market.list.length > 6 && Math.random() < 0.3) market.list.splice(Math.random() * market.list.length | 0, 1);
    const l = me.listings.find(l => Math.random() < Math.min(0.6, 0.5 * l.ref / l.price));
    if (l) {
      const buyer = pick(traders());
      me.listings.splice(me.listings.indexOf(l), 1);
      me.wallet += l.price; me.stats.sold++; if (people[buyer]) people[buyer].wallet -= l.price;
      pop('+' + sol(l.price), '!#ffd95a'); gain(4);
      log(`<b>${esc(buyer)}</b> bought your <b>${esc(l.name)}</b> · +${sol(l.price)}`, 'green');
    }
    for (const b of me.posted.slice()) {
      if (!b.taker && Math.random() < 0.35) { b.taker = pick(traders()); log(`<b>${esc(b.taker)}</b> took your bounty · ${esc(b.text)}`, 'dim'); }
      else if (b.taker && Math.random() < 0.3) {
        me.posted.splice(me.posted.indexOf(b), 1);
        if (people[b.taker]) people[b.taker].wallet += b.reward;
        log(`<b>${esc(b.taker)}</b> finished your bounty · paid ${sol(b.reward)}`, 'gold');
      }
    }
  }

  // ---------- real estate: every lot you own, what it pays, what it is worth, and what is for sale here ----------
  // the city buys land back at 80% of today's value (whatever is still owed comes out first)
  const SELLBACK = 0.8, sellFor = l => Math.max(0, (lotValue(l) + (l.owe || 0)) * SELLBACK - (l.owe || 0)), lotPic = l => 'art:' + (l.trade ? '~t_' + l.trade : l.tier < 0 ? '~land' : '~b' + l.tier);
  function estateHtml() {
    const land = Object.entries(me.lots), rent = land.reduce((a, [, l]) => a + rentOf(l), 0);
    const sale = city.plots.filter(p => !me.lots[p.key]).sort((a, b) => a.price - b.price);
    const mine = ([key, l]) => {
      const here = cityOf(key) === city, home = key === me.homeKey;
      return `<div class="row"><span>${img(lotPic(l), 32)} <b>${home ? 'HOME' : 'LOT ' + l.n}</b> · ${cityOf(key).name} · ${l.label} · ${nameOf(l)}${l.deco.length ? ` · ${l.deco.length} DECOR` : ''} · ${sol(rentOf(l))}/MIN · WORTH ${sol(lotValue(l))}${l.owe ? ` · OWES ${sol(l.owe)}` : ''}</span>
        <span>${here ? `<button data-lotview="${key}">BUILD</button> <button data-lot="${key}">PING</button>` : '<span class="dim">ANOTHER CITY</span>'} <button data-sellot="${key}">SELL · ${sol(sellFor(l))}</button></span></div>`;
    };
    return `
        ${head('REAL ESTATE')}
        <div class="grid4">
          <div><span>LOTS</span><b>${land.length}</b></div><div><span>RENT A MINUTE</span><b>${sol(rent)}</b></div>
          <div><span>PORTFOLIO</span><b>${sol(landValue())}</b></div><div><span>FOR SALE HERE</span><b>${sale.length}</b></div>
        </div>
        <h4>YOUR LAND</h4>
        ${land.map(mine).join('') || '<div class="dim">no land yet · pick one below</div>'}
        <h4>FOR SALE IN ${city.name}</h4>
        ${sale.map(p => `<div class="row"><span>${img('art:~land', 24)} LOT ${p.n} · ${p.label} · ${p.size}×${p.size} · ${sol(ask(p))}</span><span><button data-lotview="${p.key}">VIEW</button> <button data-lot="${p.key}">PING</button></span></div>`).join('') || '<div class="dim">every lot here is sold</div>'}
        ${row()}`;
  }
  function estateClick(d) {
    const p = d.lotview && city.plots.find(p => p.key === d.lotview);
    if (p) return open({ kind: 'plot', p }), true;
    if (d.sellot) sellLot(d.sellot);
  }
  // land always sells instantly back to the pool, your home included
  function sellLot(key) {
    const l = me.lots[key];
    if (!l) return;
    if (key === me.homeKey) { leaveHome(); me.homeKey = null; }
    const got = sellFor(l);
    delete me.lots[key]; me.wallet += got; refreshSolids();
    note = `sold lot ${l.n}`; log(`you sold <b>LOT ${l.n}</b> back to the city · +${sol(got)}`, 'green');
  }

  // ---------- MY THINGS (round 4): everything you own on one page, in play coins ----------
  // lots sell back at the city's 80% (what is still owed comes out first). used things sell back at half the shop price, so buying and
  // selling in a loop only loses coins. a crew banner and your stamps are listed so you can see them, but they are not for sale.
  const RESALE = 0.5, GIFT_SALE = 0.1;
  function folioItems() {
    const out = [];
    for (const [key, l] of Object.entries(me.lots)) out.push({ key: 'l:' + key, name: (key === me.homeKey ? 'HOME' : 'LOT ' + l.n) + ' · ' + cityOf(key).name, sub: `${nameOf(l)}${ready(l) ? ' · READY TO TEND' : ''} · ${l.label}`, pic: lotPic(l), worth: lotValue(l), sale: sellFor(l), cat: 'HOMES AND LOTS' });
    for (const i of ALL) if (owns(i.id)) out.push({ key: 'i:' + i.id, name: i.name, sub: i.id === me.gift ? 'FREE GIFT · PLAY ONLY' : { tools: 'TOOL', skins: 'OUTFIT', gear: 'GEAR' }[i.cat], pic: look({ item: i.id }).pic, worth: i.id === me.gift ? GIFT_SALE : i.price, sale: i.id === me.gift ? GIFT_SALE : +(i.price * RESALE).toFixed(2), gift: i.id === me.gift, cat: { tools: 'TOOLS', skins: 'OUTFITS', gear: 'GEAR' }[i.cat] });
    me.extras.forEach((x, n) => out.push({ key: 'x:' + n, name: x.name, sub: 'ODDITY', pic: look(x).pic, worth: 1, sale: RESALE, ref: x, cat: 'ODDITIES' }));
    return out;
  }
  const folioTotals = () => { const it = folioItems(); return { it, worth: it.reduce((a, o) => a + o.worth, 0), sale: it.reduce((a, o) => a + o.sale, 0) }; };
  function folioSell(key) {
    const o = folioItems().find(x => x.key === key);
    if (!o) return 0;
    const [kind, id] = key.split(/:(.*)/);
    if (kind === 'l') { sellLot(id); return o.sale; }
    if (kind === 'i') { bag(itemOf(id).cat).delete(id); me.wear.delete(id); if (me.look === id) me.look = 'you'; }
    else me.extras.splice(me.extras.indexOf(o.ref), 1);
    me.wallet += o.sale; note = `sold ${o.name.toLowerCase()}`; log(`you sold <b>${esc(o.name)}</b> · +${sol(o.sale)}`, 'green');
    return o.sale;
  }
  // every sale keeps a one-time receipt for 20 seconds: UNDO hands the things back and takes exactly those coins back (no profit, once)
  const UNDO_MS = 20000;
  function folioSale(keys) {
    const its = folioItems(), rec = { at: Date.now(), got: 0, n: 0, lots: {}, items: [], extras: [], homeKey: me.homeKey, look: me.look, wear: [...me.wear] };
    for (const k of keys) {
      const o = its.find(x => x.key === k); if (!o) continue;
      const [kind, id] = k.split(/:(.*)/);
      if (kind === 'l') rec.lots[id] = me.lots[id]; else if (kind === 'i') rec.items.push(id); else rec.extras.push(o.ref);
    }
    for (const k of keys) { const g = folioSell(k); rec.got += g; if (g) rec.n++; }
    if (sheet && rec.n) { sheet.undo = rec; sheet.confirm = false; }
    if (rec.n > 1) { note = `sold ${rec.n} things · +${sol(rec.got)}`; log(`you sold <b>${rec.n} things</b> · +${sol(rec.got)} play coins`, 'gold'); }
    save();
    return rec.got;
  }
  const folioSellAll = () => folioSale(folioItems().map(o => o.key));
  function folioUndo() {
    const r = sheet?.undo;
    if (!r || Date.now() - r.at > UNDO_MS) { if (sheet) sheet.undo = null; note = 'too late to undo'; return false; }
    if (me.wallet < r.got - 1e-9) { note = 'not enough coins to undo'; return false; }
    me.wallet -= r.got;
    for (const [key, l] of Object.entries(r.lots)) me.lots[key] = l;
    if (!me.homeKey && r.homeKey && me.lots[r.homeKey]) me.homeKey = r.homeKey;
    for (const id of r.items) bag(itemOf(id).cat).add(id);
    for (const x of r.extras) me.extras.push(x);
    me.wear = new Set(r.wear.filter(id => owns(id))); if (r.look === 'you' || me.skins.has(r.look)) me.look = r.look;
    refreshSolids(); sheet.undo = null; note = 'sale undone'; log(`you took back your sale · -${sol(r.got)}`, 'dim'); save();
    return true;
  }
  function folioHtml() {
    const { it, worth, sale } = folioTotals(), c = me.crew, conf = sheet.confirm;
    const row1 = o => `<div class="row"><span>${img(o.pic, 28)} <b>${esc(o.name)}</b> · <span class="dim">${o.sub}</span> · WORTH ${sol(o.worth)}</span><button data-fsell="${o.key}">SELL · ${sol(o.sale)}</button></div>`;
    const keep = (pic, name, sub) => `<div class="row"><span>${img(pic, 28)} <b>${name}</b> · <span class="dim">${sub}</span></span><span class="dim">NOT FOR SALE</span></div>`;
    return `
        ${head('MY THINGS')}
        <div class="grid4">
          <div><span>THINGS</span><b>${it.length}</b></div><div><span>WORTH</span><b>${sol(worth)}</b></div>
          <div><span>SELLS FOR</span><b>${sol(sale)}</b></div><div><span>COINS NOW</span><b>${sol(me.wallet)}</b></div>
        </div>
        <div class="dim">play coins only: no real money, no token, no price on any chain. land sells back at 80%, used things at half the shop price.</div>
        ${it.some(o => o.gift) ? '<div class="dim">your first thing, free for your first stamp. nothing here costs real money.</div>' : ''}
        <h4>FOR SALE</h4>
        ${['HOMES AND LOTS', 'OUTFITS', 'GEAR', 'TOOLS', 'ODDITIES'].map(c => { const g = it.filter(o => o.cat === c); return g.length ? `<div class="plaque"><span>${img(g[0].pic, 20)} ${c} · ${g.length}</span><em>WORTH ${sol(g.reduce((a, o) => a + o.worth, 0))} · PLAY COINS</em></div>${g.map(row1).join('')}` : ''; }).join('') || '<div class="dim">you own nothing to sell · the shops and the lots have plenty</div>'}
        <h4>KEPT · NOT FOR SALE</h4>
        ${keep('art:~medal', c ? esc(c.name) : 'NO BANNER YET', c ? 'YOUR CREW BANNER' : 'CLAIM ONE AT THE PLAZA')}
        ${keep('art:~medal', `PASSPORT · ${me.stamps.size} OF ${CITIES.length} STAMPS`, 'STAMPS ARE EARNED, NOT BOUGHT')}
        ${sheet.undo && Date.now() - sheet.undo.at <= UNDO_MS ? `<div class="row rcpt"><span>SOLD ${sheet.undo.n} · +${sol(sheet.undo.got)} play coins · you have ${sol(me.wallet)} now</span><button data-act="folioundo">UNDO · 20 SECONDS</button></div>` : ''}
        ${conf ? `<div class="bad">sell all ${it.length} things, homes and lots included, for ${sol(sale)}? your banner and stamps stay.</div>
          <div class="row"><button data-act="folioyes">YES, SELL EVERYTHING</button><button data-act="foliono">KEEP THEM</button></div>`
          : `<div class="row"><button data-act="folioall" ${it.length ? '' : 'disabled'}>SELL EVERYTHING · ${sol(sale)}</button><span></span></div>`}
        ${row()}`;
  }

  // ---------- pictures: every thing you can own gets a little pixel portrait ----------
  const ramp = c => [0.3, 0.5, 0.7, 0.9, 1.15, 1.5].map(k => shade(c, k));
  const lit = (c, cx, cy, rx, ry) => sphere(ramp(c), cx, cy, rx, ry);
  const flat = (c, cx = 12, cy = 12) => slope(ramp(c), 0.62, 0.025, 0.03, cx, cy);
  const dots = (s, pts, c) => pts.forEach(([x, y]) => s.px(x, y, c));
  const ART = {
    sneakers: ['#4da8ff', s => { s.poly([[3, 9], [9, 8], [13, 12], [20, 13], [22, 16], [22, 18], [3, 18]], flat('#4da8ff', 10, 12)); s.rect(2, 18, 21, 3, flat('#e8ecf6')); s.rect(3, 9, 3, 9, '#ff4fd8'); for (let i = 0; i < 3; i++) s.rect(9 + i * 2, 10 + i, 1.5, 1, '#ffffff'); s.rect(13, 15, 8, 1, '#2a6aaa'); }],
    detector: ['#ffd95a', s => { s.poly([[16, 2], [18, 3], [9, 17], [7, 16]], flat('#7c87a3')); s.rect(15, 1, 5, 4, flat('#2a3044')); s.oval(7, 19, 6.5, 2.8, lit('#ffd95a', 6, 18, 6.5, 3)); s.oval(7, 19, 3.5, 1.4, '#5a3a08'); s.rect(11, 9, 4, 3, '#14f195'); }],
    lockpick: ['#c0c6d8', s => { s.oval(6, 18, 4, 4, lit('#ffd95a', 5, 17, 4, 4)); s.oval(6, 18, 1.8, 1.8, null); s.poly([[8, 15], [20, 3], [21, 4], [9, 16]], flat('#c0c6d8')); s.rect(19, 3, 1.5, 3, '#c0c6d8'); s.poly([[9, 19], [21, 9], [21.6, 10.2], [9.6, 20]], flat('#7c87a3')); s.rect(20, 10, 2, 1.2, '#7c87a3'); }],
    lambo: ['#ffd95a', s => { s.poly([[1, 15], [6, 11], [12, 9], [17, 10], [23, 14], [23, 18], [1, 18]], flat('#ffd95a', 12, 12)); s.poly([[8, 11.5], [12, 10], [16, 11], [18, 13], [7, 13]], '#1a2a3a'); s.rect(1, 15, 3, 1.5, '#ff3b4f'); s.rect(21, 14.5, 2, 1.5, '#fff0c0'); [6, 18].forEach(x => { s.oval(x, 18, 3, 3, lit('#2a3044', x - 1, 17, 3, 3)); s.oval(x, 18, 1.2, 1.2, '#c0c6d8'); }); }],
    'CHEST MAP': ['#e0c690', s => { s.rect(3, 4, 18, 16, (X, Y, x, y) => hash(x, y, 3) > 0.8 ? '#c8a874' : '#e0c690'); s.rect(3, 4, 18, 1, '#a88a5a'); s.rect(3, 19, 18, 1, '#a88a5a'); dots(s, [[6, 16], [8, 14], [10, 13], [12, 11], [14, 10]], '#7a5a3a'); for (let k = -2; k <= 2; k++) dots(s, [[17 + k, 8 + k], [17 + k, 8 - k]], '#ff3b4f'); }],
    'HOUSE TOUR': ['#ff8a8a', s => { s.poly([[12, 2], [22, 11], [2, 11]], flat('#ff3b4f', 12, 6)); s.rect(4, 11, 16, 11, flat('#cfc2a4')); s.rect(10, 15, 4, 7, '#3a2a22'); s.rect(5.5, 13, 3, 3, '#ffd95a'); s.rect(15.5, 13, 3, 3, '#ffd95a'); s.rect(16, 3, 2, 5, '#59617c'); }],
    'LUCKY COIN': ['#ffd95a', s => { s.oval(12, 12, 9, 9, lit('#ffc83c', 10, 9, 9, 9)); s.oval(12, 12, 6.5, 6.5, '#d99a20'); s.oval(12, 12, 5.5, 5.5, lit('#ffe27a', 11, 10, 6, 6)); [[12, 9.5], [9.5, 12], [14.5, 12], [12, 14.5]].forEach(([x, y]) => s.oval(x, y, 1.8, 1.8, '#14a05a')); }],
    'SIGNED SCREENSHOT': ['#4da8ff', s => { s.rect(2, 4, 20, 16, flat('#8a6a3a')); s.rect(4, 6, 16, 12, (X, Y) => Y > 14 ? '#1f4e36' : Y > 11 ? '#4da8ff' : '#2a4a8a'); s.oval(16, 9, 1.6, 1.6, '#ffe27a'); dots(s, [[6, 16], [7, 15], [8, 16], [9, 15], [10, 15], [11, 16], [12, 15]], '#ffffff'); }],
    'CODE CRACK TIPS': ['#ff4fd8', s => { s.rect(4, 2, 14, 20, '#e8ecf6'); s.rect(4, 2, 14, 2, '#ff4fd8'); for (let y = 6; y < 20; y += 3) s.rect(6, y, y % 2 ? 8 : 10, 1, '#7c87a3'); s.poly([[19, 6], [21, 7], [15, 20], [13.5, 21], [13.5, 19]], flat('#ffd95a')); }],
    'MYSTERY BOX': ['#c070ff', s => { s.rect(3, 8, 18, 14, flat('#7a4ac0')); s.rect(2, 6, 20, 4, flat('#9a6ae0')); s.rect(10.5, 6, 3, 16, '#ffd95a'); s.oval(9, 4.5, 3, 2, '#ffd95a'); s.oval(15, 4.5, 3, 2, '#ffd95a'); dots(s, [[5, 12], [6, 11], [7, 11], [8, 12], [8, 13], [7, 14], [7, 16]], '#ffffff'); }],
  };
  // the dock's tabs, the five buildings and every decor piece get a portrait too (keys start with ~ so no item name can clash)
  const win = (s, xs, ys, w, h, on = '#ffd95a', off = '#2a3a5a') => ys.forEach((y, j) => xs.forEach((x, i) => s.rect(x, y, w, h, (i + j) % 3 ? on : off)));
  Object.assign(ART, {
    '~bag': ['#c0843a', s => { s.oval(12, 5, 4, 3, '#7a4a1a'); s.oval(12, 5, 2.4, 1.6, null); s.oval(12, 14.5, 8.5, 8, lit('#c0843a', 10, 12, 8, 8)); s.rect(4.5, 8, 15, 5, flat('#a06a2a')); s.rect(11, 11, 2, 2.5, '#ffd95a'); }],
    '~land': ['#5dff8a', s => { s.poly([[12, 11], [23, 16], [12, 21], [1, 16]], flat('#4aa070', 12, 16)); s.poly([[12, 21], [23, 16], [23, 17.5], [12, 22.5]], '#3a6a3a'); s.poly([[1, 16], [12, 21], [12, 22.5], [1, 17.5]], '#2f5a30'); s.rect(11.5, 2, 1.2, 14, '#c0c6d8'); s.poly([[12.7, 2], [20, 4.5], [12.7, 7.5]], flat('#ffd95a')); }],
    '~mkt': ['#7cd0ff', s => { s.poly([[3, 12], [12, 3], [22, 3], [22, 13], [13, 22]], lit('#7cd0ff', 14, 8, 10, 10)); s.oval(17.5, 7.5, 2, 2, '#1d2233'); s.rect(9, 11, 6, 1.5, '#ffffff'); s.rect(8, 14, 5, 1.5, '#ffffff'); s.rect(11.3, 9.5, 1.4, 7, '#ffffff'); }],
    '~shop': ['#ff4fd8', s => { s.rect(4, 10, 16, 12, flat('#cfc2a4')); for (let i = 0; i < 5; i++) s.rect(3 + i * 3.6, 6, 3.6, 4.5, i % 2 ? '#ffffff' : '#ff4fd8'); s.rect(6, 13, 6, 5, '#7cd0ff'); s.rect(14, 14, 4, 8, '#3a2a22'); s.rect(3, 4, 18, 2, '#59617c'); }],
    '~play': ['#c070ff', s => { s.oval(12, 13, 10.5, 6.5, flat('#4a5470')); s.rect(4.5, 12, 5.5, 1.8, '#e8ecf6'); s.rect(6.4, 10.1, 1.8, 5.6, '#e8ecf6'); s.oval(16, 11.5, 1.5, 1.5, '#ff3b4f'); s.oval(18.8, 14.2, 1.5, 1.5, '#14f195'); s.oval(13.5, 14.5, 1.2, 1.2, '#ffd95a'); }],
    '~train': ['#4da8ff', s => { s.rect(5, 3, 14, 16, flat('#4da8ff')); s.rect(7, 5, 10, 6, '#1a2a3a'); s.rect(5, 13, 14, 1.2, '#ffffff'); s.oval(8, 16, 1.5, 1.5, '#ffe27a'); s.oval(16, 16, 1.5, 1.5, '#ffe27a'); s.rect(6, 19, 3, 2.5, '#2a3044'); s.rect(15, 19, 3, 2.5, '#2a3044'); s.rect(2, 22, 20, 1, '#7c87a3'); }],
    '~me': ['#14f195', s => { s.oval(12, 21, 8.5, 5.5, lit('#14f195', 10, 19, 8, 5)); s.oval(12, 9, 4.8, 5, lit('#f0c8a0', 11, 8, 5, 5)); s.rect(7, 3.5, 10, 3.5, '#2a2030'); s.rect(9.5, 8.5, 1.4, 1.6, '#1a1a24'); s.rect(13.2, 8.5, 1.4, 1.6, '#1a1a24'); }],
    '~chat': ['#e8ecf6', s => { s.rect(2, 4, 20, 12, flat('#e8ecf6')); s.poly([[6, 15], [11, 15], [5, 21]], '#e8ecf6'); [7, 12, 17].forEach(x => s.oval(x, 10, 1.4, 1.4, '#4a5470')); }],
    '~top': ['#ffd95a', s => { s.oval(5, 7, 3, 3.5, '#d99a20'); s.oval(5, 7, 1.6, 2.2, null); s.oval(19, 7, 3, 3.5, '#d99a20'); s.oval(19, 7, 1.6, 2.2, null); s.poly([[6, 2], [18, 2], [17, 10], [12, 14], [7, 10]], lit('#ffd95a', 10, 5, 7, 7)); s.rect(11, 14, 2, 4, '#d99a20'); s.rect(7, 18, 10, 3.5, flat('#8a6a3a')); }],
    '~news': ['#9aa3bd', s => { s.rect(4, 3, 16, 18, '#e8ecf6'); s.rect(6, 5, 12, 3, '#4a5470'); s.rect(6, 10, 5, 5, '#ff3b4f'); for (let y = 10; y < 19; y += 2) s.rect(y < 15 ? 12.5 : 6, y, y < 15 ? 5.5 : 12, 1, '#9aa3bd'); }],
    '~t_farm': ['#8fbf3a', s => { s.rect(2, 12, 20, 10, flat('#4a3422')); [13, 16, 19].forEach(y => s.rect(3, y, 18, 2, '#4fae48')); [5, 9, 13, 17].forEach(x => s.rect(x, 14, 1, 1, '#ffd95a')); s.rect(15, 4, 7, 7, flat('#c4364a')); s.poly([[14, 5], [18.5, 1], [23, 5]], flat('#8a3a30', 18, 3)); }],
    '~t_workshop': ['#ff9a3a', s => { s.rect(3, 10, 14, 12, flat('#59617c')); s.rect(4, 8, 12, 3, '#3b4560'); s.rect(15, 3, 4, 9, '#7a4a3a'); s.oval(18, 2, 2, 1.4, '#8a93ad'); s.rect(6, 16, 4, 6, '#ff9a3a'); s.rect(19, 18, 3, 3, '#ffd95a'); }],
    '~t_orchard': ['#5dff8a', s => { s.rect(2, 16, 20, 6, flat('#1f4e36')); [[7, 10], [17, 12]].forEach(([x, y]) => { s.rect(x - 1, y + 3, 2, 7, '#6a4a2a'); s.oval(x, y, 5, 4.5, lit('#3f8f4a', x - 2, y - 2, 4, 4)); s.rect(x - 2, y + 1, 1.5, 1.5, '#ffd95a'); s.rect(x + 2, y - 1, 1.5, 1.5, '#ff8ab8'); }); }],
    '~b0': ['#9aa3bd', s => { s.rect(6, 12, 12, 10, flat('#8a7a5a')); s.poly([[3, 13], [12, 6], [21, 13]], flat('#9aa3bd', 12, 9)); s.rect(10.5, 16, 3, 6, '#3a2a22'); s.rect(14.5, 14.5, 2, 2, '#ffd95a'); }],
    '~b1': ['#ff8a8a', s => { s.rect(4, 10, 16, 12, flat('#cfc2a4')); s.poly([[2, 11], [12, 2], [22, 11]], flat('#c4364a', 12, 6)); win(s, [6, 15], [12.5, 17], 3, 2.5); s.rect(10.5, 16, 3, 6, '#3a2a22'); }],
    '~b2': ['#7cd0ff', s => { s.rect(1, 12, 22, 10, flat('#e8dcc0')); s.rect(7, 6, 10, 6, flat('#d8ccb0')); s.rect(0, 11, 24, 1.5, '#7a6a5a'); s.rect(6, 5, 12, 1.5, '#7a6a5a'); win(s, [3, 7, 14, 18], [14.5], 3, 3, '#7cd0ff', '#ffd95a'); s.rect(9, 7.5, 6, 2.5, '#7cd0ff'); s.rect(10.5, 17, 3, 5, '#3a2a22'); }],
    '~b3': ['#4da8ff', s => { s.rect(7, 4, 10, 18, flat('#3b4a6a')); s.poly([[12, 0], [13.2, 4], [10.8, 4]], '#c0c6d8'); s.rect(6, 4, 12, 1.5, '#7c87a3'); win(s, [8.5, 12.5], [6.5, 9.5, 12.5, 15.5, 18.5], 3, 1.6); }],
    '~b4': ['#ffd95a', s => { s.rect(1, 10, 22, 12, flat('#f0e8d8')); s.poly([[0, 10.5], [12, 3], [24, 10.5]], flat('#d8ccb0', 12, 7)); [3, 6.5, 16, 19.5].forEach(x => s.rect(x, 11.5, 1.5, 9.5, '#ffffff')); s.rect(10, 15, 4, 7, '#5a3a1a'); s.rect(10, 14, 4, 1, '#ffd95a'); s.rect(0, 21, 24, 1.5, '#9aa3bd'); s.oval(12, 7.5, 1.3, 1.3, '#ffd95a'); }],
    '~lamp': ['#ffe27a', s => { s.oval(12, 7, 4, 2.5, '#ffe27a'); s.rect(11, 6, 2, 15, '#59617c'); s.rect(8.5, 3.5, 7, 2.5, '#2a3044'); s.rect(9, 21, 6, 1.5, '#2a3044'); }],
    '~garden': ['#5dff8a', s => { s.rect(3, 17, 18, 4.5, flat('#6a4a2a')); [[7, 14], [12, 12.5], [17, 14]].forEach(([x, y]) => s.oval(x, y, 4, 3.5, lit('#4aa070', x - 1, y - 1, 4, 3.5))); dots(s, [[6, 12], [12, 10], [17, 12], [9, 15], [15, 15]], '#ff4fd8'); dots(s, [[8, 13], [14, 11], [18, 13]], '#ffd95a'); }],
    '~sign': ['#ff4fd8', s => { s.rect(5, 15, 1.5, 7, '#59617c'); s.rect(17.5, 15, 1.5, 7, '#59617c'); s.rect(2, 6, 20, 10, '#1a1028'); s.rect(2, 6, 20, 1, '#ff4fd8'); s.rect(2, 15, 20, 1, '#ff4fd8'); s.rect(4.5, 9.5, 6, 3, '#ff9be8'); s.rect(12, 9.5, 7.5, 3, '#7cd0ff'); }],
    '~trim': ['#ffd95a', s => { s.rect(3, 3, 18, 18, flat('#ffd95a')); s.rect(6, 6, 12, 12, '#2a3044'); s.rect(7, 7, 10, 10, flat('#cfc2a4')); dots(s, [[4.5, 4.5], [19, 4.5], [4.5, 19], [19, 19]], '#fff0c0'); }],
    '~fountain': ['#4da8ff', s => { s.oval(12, 18.5, 10, 3.5, lit('#9aa3bd', 11, 17, 10, 4)); s.oval(12, 17.5, 8, 2, '#4da8ff'); s.rect(11, 9, 2, 8, '#c0c6d8'); s.oval(12, 9, 4, 1.6, '#c0c6d8'); dots(s, [[12, 4], [10, 5], [14, 5], [8, 7], [16, 7], [7, 10], [17, 10]], '#9fe0ff'); }],
    '~beacon': ['#7cd0ff', s => { s.poly([[10, 14], [14, 14], [20, 0], [4, 0]], '#2a4a8a'); s.poly([[11, 14], [13, 14], [15, 0], [9, 0]], '#7cd0ff'); s.oval(12, 15, 3, 2.5, '#ffffff'); s.rect(8, 17, 8, 5, flat('#3b4256')); }],
    '~sweet': ['#14f195', s => { s.rect(10.5, 0.5, 3, 2.5, '#c0c6d8'); s.rect(17, 3, 2.5, 2, '#c0c6d8'); s.oval(12, 13.5, 9.5, 9.5, lit('#4a5470', 10, 11, 9, 9)); s.oval(12, 13.5, 7.5, 7.5, '#0d111c'); s.poly([[12, 13.5], [16.5, 7.3], [19.4, 11]], '#14f195'); s.poly([[11.3, 13.8], [12.6, 14.4], [18, 9.2], [17.2, 8.4]], '#ff4fd8'); s.oval(12, 13.8, 1.5, 1.5, '#ffd95a'); }],
    '~pin': ['#ff4fd8', s => { s.oval(12, 9, 6.5, 7, '#c0c6d8'); s.oval(12, 9, 4, 4.8, null); s.rect(3, 10, 18, 12, flat('#ff4fd8', 10, 14)); s.rect(5, 13, 14, 5.5, '#06140e'); for (let i = 0; i < 4; i++) s.rect(6.3 + i * 3.2, 14, 2, 3.5, i < 2 ? '#14f195' : '#59617c'); s.rect(3, 20.5, 18, 1.5, '#a03c8a'); }],
    '~chest': ['#ffd95a', s => { s.rect(3, 6, 18, 5, flat('#a06a3a', 12, 7)); s.rect(3, 11, 18, 10, flat('#8a5a2a')); s.rect(3, 10.5, 18, 1.5, '#ffd95a'); s.rect(5, 6, 1.5, 15, '#d99a20'); s.rect(17.5, 6, 1.5, 15, '#d99a20'); s.rect(10.5, 9, 3, 5, '#ffd95a'); s.rect(11.3, 11, 1.4, 1.8, '#3a2a22'); }],
    '~job': ['#e0c690', s => { s.rect(4, 3, 16, 19, flat('#a06a3a')); s.rect(6, 5, 12, 15, '#e8ecf6'); s.rect(9, 1.5, 6, 3.5, flat('#c0c6d8')); for (let y = 8; y < 18; y += 3.5) { dots(s, [[7.5, y + 0.5], [8.5, y + 1.5], [9.5, y]], '#14a05a'); s.rect(11, y + 0.5, 5.5, 1, '#9aa3bd'); } }],
    '~medal': ['#ffd95a', s => { s.poly([[6, 1], [11, 1], [13, 10], [9, 11]], '#4da8ff'); s.poly([[13, 1], [18, 1], [15, 11], [11, 10]], '#ff3b4f'); s.oval(12, 16, 6.5, 6.5, lit('#ffc83c', 10, 14, 6.5, 6.5)); s.oval(12, 16, 4, 4, '#d99a20'); s.oval(12, 16, 3, 3, lit('#ffe27a', 11, 15, 3, 3)); }],
    '~neon': ['#ff4fd8', s => { s.rect(1, 9, 7, 13, flat('#2a2048')); s.rect(9, 4, 7, 18, flat('#1f2a4a')); s.rect(17, 11, 6, 11, flat('#2a2048')); s.rect(9, 2, 7, 1.6, '#ff3b4f'); win(s, [2.5, 5], [11, 14, 17, 20], 1.4, 1.6, '#ff4fd8', '#2a3a5a'); win(s, [10.5, 13.5], [6, 9, 12, 15, 18], 1.4, 1.6, '#4da8ff', '#ff4fd8'); win(s, [18.5, 21], [13, 16, 19], 1.4, 1.6, '#ff4fd8', '#4da8ff'); dots(s, [[3, 2], [6, 5], [19, 3], [22, 7], [1, 6]], '#7cd0ff'); }],
    '~sun': ['#ff8a3a', s => { s.oval(11, 13, 8.5, 8.5, lit('#ff8a3a', 10, 10, 8, 8)); s.rect(2, 9, 18, 1, '#ffd95a'); s.rect(3, 11.5, 16, 1, '#ffd95a'); s.rect(3, 13, 8, 6, flat('#c4364a')); win(s, [4.5, 8], [14.5], 2, 2, '#ffd95a', '#ffd95a'); s.rect(18.5, 6, 1.6, 13, '#7a4a1a'); s.poly([[19, 6], [24, 5], [20, 7.5]], '#4aa070'); s.poly([[19, 6], [14, 4.5], [18.5, 7.5]], '#4aa070'); s.poly([[19, 6], [22, 1.5], [20, 6.5]], '#3a8a5a'); s.rect(0, 19, 24, 3, flat('#8a5a3a')); for (let x = 1; x < 24; x += 3) s.rect(x, 19, 1, 3, '#6a4a2a'); }],
    '~frost': ['#7cd0ff', s => { s.poly([[0, 21], [9, 4], [14, 12], [17, 8], [24, 21]], flat('#7c87a3', 10, 10)); s.poly([[6.4, 9], [9, 4], [11.6, 8.5], [10, 10], [8.5, 8.8]], '#ffffff'); s.poly([[15.5, 10], [17, 8], [18.8, 11], [17, 11.5]], '#ffffff'); s.rect(3, 13, 5, 9, flat('#7cd0ff')); win(s, [4, 6], [14.5, 17, 19.5], 1.2, 1.5, '#e8f8ff', '#3a6a9a'); s.rect(0, 21, 24, 1.5, '#e8ecf6'); dots(s, [[13, 3], [20, 5], [2, 4], [22, 15]], '#ffffff'); }],
    '~statue': ['#ffd95a', s => { s.rect(7, 18, 10, 4, flat('#9aa3bd')); s.oval(12, 4.5, 2.5, 2.5, lit('#ffd95a', 11, 4, 2.5, 2.5)); s.rect(9.5, 7.5, 5, 7.5, flat('#ffc83c')); s.poly([[14.5, 8], [19, 2], [20, 3], [15, 10]], '#ffc83c'); s.rect(7, 8, 2.5, 5, '#d99a20'); s.rect(10, 15, 1.6, 3, '#d99a20'); s.rect(12.4, 15, 1.6, 3, '#d99a20'); }],
  });
  const TINTS = ['#c0843a', '#4a8ac0', '#a04a8a', '#4aa070', '#c0a03a'];
  const parcel = c => s => { s.rect(3, 9, 18, 13, flat(c)); s.rect(2, 6, 20, 4, flat(shade(c, 1.25))); s.rect(11, 6, 2, 16, '#e0c690'); s.rect(3, 14, 18, 1.5, '#e0c690'); };
  const tint = name => TINTS[[...name].reduce((a, ch) => a + ch.charCodeAt(0), 0) % TINTS.length];
  const pics = new Map();
  function sprite(key) {
    let p = pics.get(key);
    if (p) return p;
    const at = key.indexOf(':'), kind = key.slice(0, at), id = key.slice(at + 1);
    let s;
    if (kind === 'skin') s = operator(id, 'stand', [], 1);
    else if (kind === 'gear') s = operator('you', 'stand', [id], 1);
    else if (kind === 'who') { const [l, g] = id.split('|'); s = operator(l, 'stand', g ? g.split(',') : [], 1); }
    else {
      s = grid(26, 26, 1, -1);
      (ART[id]?.[1] || parcel(tint(id)))(s);
      outline(s);
    }
    const { g } = s;
    let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0;
    g.forEach((r, y) => r.forEach((c, x) => { if (c) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }));
    if (x0 > x1) x0 = y0 = 0;
    const cv = document.createElement('canvas'), cx = cv.getContext('2d');
    cv.width = x1 - x0 + 1; cv.height = y1 - y0 + 1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (g[y][x]) { cx.fillStyle = g[y][x].replace('!', ''); cx.fillRect(x - x0, y - y0, 1, 1); }
    pics.set(key, p = { u: cv.toDataURL(), w: cv.width, h: cv.height });
    return p;
  }
  const img = (key, size) => { const p = sprite(key), k = Math.max(1, Math.round(size / Math.max(p.w, p.h))); return `<img src="${p.u}" width="${p.w * k}" height="${p.h * k}" alt="">`; };
  document.querySelectorAll('#tabs [data-ic]').forEach(i => i.innerHTML = img('art:' + i.dataset.ic, 28));
  // what a thing looks like: its picture, its glow and its kind
  function look(o) {
    const it = o.item && itemOf(o.item);
    if (it) return it.cat === 'skins' ? { pic: 'skin:' + it.id, col: it.g, cat: 'OUTFIT' } : it.cat === 'gear' ? { pic: 'gear:' + it.id, col: '#ffd95a', cat: 'GEAR' } : { pic: 'art:' + it.id, col: ART[it.id][0], cat: 'TOOL' };
    return { pic: 'art:' + o.name, col: ART[o.name]?.[0] || tint(o.name), cat: 'EXTRA' };
  }
  const RARITY = [[2, 'COMMON', '#9aa3bd'], [5, 'RARE', '#4da8ff'], [12, 'EPIC', '#c070ff'], [1e9, 'LEGENDARY', '#ffd95a']];
  const tags = c => { const r = c.price != null && RARITY.find(r => c.price < r[0]); return `<div class="tags">${r ? `<i style="--r:${r[2]}">${r[1]}</i>` : '<span></span>'}<span>${c.cat}</span></div>`; };
  const priceTag = c => c.tag ?? (c.price != null ? sol(c.price) : '');
  // a card: a picture box (click it for the big view), rarity and kind, name, who made it, price, one button
  const cards = new Map();
  function card(c) {
    cards.set(c.key, c);
    return `<div class="card" style="--c:${c.col}"><button class="pic" data-zoom="${c.key}" title="look closer">${img(c.pic, 112)}</button>${tags(c)}
      <b>${esc(c.name)}</b><span class="by">${c.by ? 'BY ' + esc(c.by) : esc(c.sub || '')}</span><div class="buy"><em>${priceTag(c)}</em>${c.btn}</div></div>`;
  }
  function zoomHtml(c) {
    return `<div class="zoom" style="--c:${c.col}"><div class="big">${img(c.pic, 300)}</div>
      <div class="info">${tags(c)}<h2>${esc(c.name)}</h2>${c.by ? `<span class="by">BY ${esc(c.by)}</span>` : ''}${c.says ? `<p>${esc(c.says)}</p>` : ''}
      <div class="buy"><em>${priceTag(c)}</em>${c.btn}</div></div></div>
      <div class="row"><button data-act="unzoom">BACK</button><span class="note">${note}</span><button data-act="close">CLOSE · ESC</button></div>`;
  }
  // ---------- sign-up: a devnet wallet for everyone ----------
  const showAddr = () => { const a = $('addr'); if (!a) return; a.hidden = !acct; if (acct) a.textContent = short(acct.address) + ' · DEVNET'; };
  async function signup() {
    const name = ($('sun')?.value || '').toUpperCase().replace(/[^A-Z0-9_]/g, '').slice(0, 12), pass = $('sup')?.value || '';
    if (pass.length < 8) { note = 'the passphrase needs 8+ characters'; return render(); }
    note = 'making your wallet…'; render();
    try { acct = await makeWallet(pass); } catch { note = 'this browser cannot make Ed25519 keys · try a recent Chrome, Edge, Firefox or Safari'; return render(); }
    if (!fresh) localStorage.setItem(WALLET, JSON.stringify(acct));
    if (name) me.tag = name;
    showAddr(); hud();
    log(`welcome, <b>${esc(me.tag)}</b> · your devnet wallet is <b>${short(acct.address)}</b>`, 'gold');
    open({ kind: 'profile', tab: true }); note = 'wallet made · devnet only'; render();
  }
  async function reveal() {
    try { secret = await revealKey($('rp')?.value || ''); note = ''; } catch { note = 'wrong passphrase'; }
    render();
  }

  const tradeLine = st => { const b = bonusOf(st); return `pays ${sol(rentOf(st))} a minute · base ${sol(baseRent(st))}${b.nb ? ` · neighbours +${b.nb}%` : ''}${b.care ? ` · tended +${b.care}%` : ''} · worth ${sol(lotValue(st))}. play coins, capped at +${BONUS_CAP}%. ${ready(st) ? `tending now pays ${sol(rentOf(st))}.` : `next tend in ${Math.ceil((TEND_MS - (Date.now() - st.tend)) / 6e4)} min.`} no cash value.`; };
  function builder(st, plot) {
    const trades = plot && st.tier < 0 && !st.trade ? `
      <h4>OR WORK THE LAND · PLAY COINS</h4>
      <div class="tiles">${Object.entries(TRADES).map(([k, T]) => `<button class="tile" data-trade="${k}" title="${T.flex}">${img('art:~t_' + k, 44)}<b>${T.name}</b><em>${sol(T.price)}</em><span class="note">${T.rent.toFixed(1)}/min</span></button>`).join('')}</div>
      <div class="dim">a farm beside a workshop earns more. an orchard lifts every lot near it. tend a lot now and then for a little more. all play coins, nothing real.</div>` : '';
    if (st.trade) return `<h4>${nameOf(st)} · ${TRADES[st.trade].flex.toUpperCase()}</h4>
      <h4>DECOR · EACH PIECE ADDS 10% RENT</h4>
      <div class="tiles">${DECO.map(d => `<button class="tile ${st.deco.includes(d.id) ? 'own' : ''}" data-deco="${d.id}" ${st.deco.includes(d.id) ? 'disabled' : ''}>${img('art:~' + d.id, 36)}<b>${d.name}</b><em>${st.deco.includes(d.id) ? 'PLACED' : sol(d.price)}</em></button>`).join('')}</div>`;
    return trades + `
      <h4>BUILD</h4>
      <div class="tiles">${TIERS.map((T, i) => {
        const built = i <= st.tier;
        return `<button class="tile ${built ? 'own' : ''}" data-tier="${i}" title="${T.flex}" ${built ? 'disabled' : ''}>${img('art:~b' + i, 44)}<b>${T.name}</b><em>${built ? 'BUILT' : sol(jump(st, i))}</em><span class="note">${T.rent.toFixed(1)}/min</span></button>`;
      }).join('')}</div>
      <h4>PAINT · FREE TO CHANGE</h4>
      <div class="swatches">${PAINT.map((p, i) => `<button class="sw ${st.paint === i ? 'on' : ''}" data-paint="${i}" style="background:${p}"></button>`).join('')}</div>
      <h4>DECOR · EACH PIECE ADDS 10% RENT</h4>
      <div class="tiles">${DECO.map(d => `<button class="tile ${st.deco.includes(d.id) ? 'own' : ''}" data-deco="${d.id}" ${st.deco.includes(d.id) ? 'disabled' : ''}>${img('art:~' + d.id, 36)}<b>${d.name}</b><em>${st.deco.includes(d.id) ? 'PLACED' : sol(d.price)}</em></button>`).join('')}</div>`;
  }

  const BADGES = [
    ['PROPERTY BARON', () => Object.keys(me.lots).length >= 3], ['SOCIAL', () => me.friends.size >= 3],
    ['ARCADE RAT', () => me.stats.games >= 10], ['SHARP EYE', () => me.stats.best >= 6],
    ['PIN MASTER', () => me.stats.pins >= 5], ['HOMEOWNER', () => !!me.homeKey], ['LANDLORD', () => Object.keys(me.lots).length > 1],
    ['SKYLINE', () => Object.values(me.lots).some(l => l.tier === 3)], ['MANSION LIFE', () => Object.values(me.lots).some(l => l.tier === 4)],
    ['LAMBO', () => has('lambo')], ['TYCOON', () => Object.values(me.lots).reduce((a, l) => a + rentOf(l), 0) >= 2], ['TRADER', () => me.stats.sold > 0], ['DRIPPED', () => me.skins.size >= 3], ['GLOBETROTTER', () => me.seen.size === 3],
  ];
  const badges = () => BADGES.filter(([, ok]) => ok()).map(([b]) => b);
  const board = () => Object.values(people).filter(p => !p.city || p.city === city.id)
    .map(p => ({ name: p === me ? me.tag : p.name, me: p === me, total: p === me ? worth() : p.wallet + p.stake })).sort((a, b) => b.total - a.total);
  const rank = () => board().findIndex(p => p.me) + 1;

  // ---------- the arcade: quick games that pay in coins ----------
  // CODE CRACK: a 4-digit code, every digit different; HIT is right digit right place, NEAR is right digit wrong place
  const newPin = () => ({ digits: [...'0123456789'].sort(() => Math.random() - 0.5).slice(0, 4).join(''), tries: [], left: 8 });
  // SWEET SPOT: stop the sweeping line inside the green; the green shrinks and the line speeds up every hit
  const newSweet = (round = 1, pay = 0) => {
    const w = Math.max(7, 30 - round * 3);
    return { round, pay, w, a: Math.random() * (100 - w), dur: Math.max(0.45, 1.4 - round * 0.09), over: false };
  };
  let sweet = null, sweptAt = 0;
  function gamesHtml() {
    const v = sheet.view;
    if (v === 'pin') {
      const p = pinGame ||= newPin(), over = p.left <= 0 || p.won;
      return `
        <div class="kicker">${img('art:~pin', 24)} ARCADE · CODE CRACK</div>
        <div class="dim">guess the 4-digit code, every digit different. HIT is a right digit in the right place, NEAR is a right digit in the wrong place. 8 tries. crack it in fewer for a bigger payout.</div>
        <div class="tries">${p.tries.map(t => `<span>${t.g} · ${t.hit} HIT ${t.near} NEAR</span>`).join('')}</div>
        <div class="${p.won ? 'live' : over ? 'bad' : ''}">${p.won ? `cracked · +${sol(p.won)} · +20 XP` : over ? `out of tries · it was ${p.digits}` : `${p.left} tries left · pays ${sol(0.1 + p.left * 0.05)} now`}</div>
        ${over ? '' : '<input id="pg" maxlength="4" inputmode="numeric" placeholder="four digits, then enter" autocomplete="off">'}
        <div class="row"><button data-act="arcade">← ARCADE</button><span class="note">${note}</span>${over ? '<button data-act="newpin">PLAY AGAIN</button>' : '<button data-act="guess">GUESS</button>'}</div>`;
    }
    if (v === 'sweet') {
      const s = sweet ||= newSweet();
      return `
        <div class="kicker">${img('art:~sweet', 24)} ARCADE · SWEET SPOT · ROUND ${s.round}</div>
        <div class="stake">${sol(s.pay)}</div>
        <div class="dim">stop the line inside the green with SPACE. every hit pays more than the last, and the green gets smaller. one miss and the run is over, but you keep what you made.</div>
        ${s.over ? '' : `<div class="sweet"><b style="left:${s.a}%;width:${s.w}%"></b><i style="animation-duration:${s.dur}s"></i></div>`}
        <div class="${s.over ? 'bad' : 'live'}">${s.over ? `missed · run over · you kept ${sol(s.pay)}` : `next hit pays ${sol(0.05 * s.round)}`}</div>
        <div class="row"><button data-act="arcade">← ARCADE</button><span class="note">${note}</span>${s.over ? '<button data-act="newsweet">PLAY AGAIN</button>' : '<button data-act="stop">STOP · SPACE</button>'}</div>`;
    }
    return `
      <div class="kicker">ARCADE</div>
      <div class="dim">quick games that pay out in coins and XP. play as much as you like.</div>
      <div class="moves">
        <button data-game="sweet" class="ic">${img('art:~sweet', 48)}<span><b>SWEET SPOT</b><br><span class="note">timing · each hit pays more · best ${me.stats.best}</span></span></button>
        <button data-game="pin" class="ic">${img('art:~pin', 48)}<span><b>CODE CRACK</b><br><span class="note">logic · up to ${sol(0.45)} · cracked ${me.stats.pins}</span></span></button>
      </div>
      ${row()}`;
  }
  function pinGuess() {
    const box = $('pg'), p = pinGame, g = box?.value.trim();
    if (!box || !p) return;
    box.value = '';
    if (!/^\d{4}$/.test(g) || new Set(g).size < 4) { note = 'four different digits'; return render(); }
    const hit = [...g].filter((c, i) => p.digits[i] === c).length, near = [...g].filter(c => p.digits.includes(c)).length - hit;
    p.left--; p.tries.push({ g, hit, near }); note = '';
    if (!p.left && hit < 4) me.stats.games++;
    if (hit === 4) {
      p.won = 0.1 + (p.left + 1) * 0.05; me.wallet += p.won; me.stats.pins++; me.stats.games++; gain(20);
      log(`you cracked the code · +${sol(p.won)}`, 'green');
    }
    render(); hud();
    $('pg')?.focus();
  }
  function sweetStop() {
    const s = sweet;
    if (!s || s.over) return;
    const k = (performance.now() - sweptAt) / 1000 / s.dur % 2, pos = (k < 1 ? k : 2 - k) * 100;
    if (pos >= s.a - 1 && pos <= s.a + s.w + 1) {
      const won = 0.05 * s.round;
      me.wallet += won; gain(2);
      sweet = newSweet(s.round + 1, s.pay + won);
      me.stats.best = Math.max(me.stats.best, s.round);
      note = `hit · +${sol(won)}`;
    } else {
      s.over = true; me.stats.games++; note = '';
      if (s.pay) log(`sweet spot run · ${s.round - 1} hits · +${sol(s.pay)}`, 'green');
    }
    render(); hud();
  }

  // ---------- one click handler for every sheet ----------
  const pay = cost => { if (me.wallet < cost - 1e-9) { note = 'not enough coins'; return false; } me.wallet -= cost; return true; };
  panelEl.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || !sheet || b.disabled) return;
    const d = b.dataset, act = d.act;
    if (act === 'close') return close();
    if (d.zoom) { sheet.zoom = d.zoom; note = ''; return render(); }
    if (act === 'unzoom') { sheet.zoom = null; note = ''; return render(); }
    if (d.cat) { sheet.cat = d.cat; return render(); }
    if (d.city) return travel(CITIES.find(c => c.id === d.city));
    if (act === 'build') return open({ kind: 'build', tab: true });
    if (act === 'pinghome') { close(); return pingHome(); }
    if (act === 'pinglot' || act === 'pingcheap' || d.lot) {
      const free = d.lot ? city.plots.find(p => p.key === d.lot) : freeLot(act === 'pingcheap' ? 'cheap' : 'near');
      if (!free) { note = 'every lot in this city is sold'; return render(); }
      close(); return ping(...free.door, me.lots[free.key] ? `your lot ${free.n}` : `lot ${free.n} · ${sol(free.price)}`);
    }
    if (d.view) { sheet.view = d.view; note = ''; return render(); }
    if (act === 'folio') return open({ kind: 'folio' });
    if (act === 'folioall') { sheet.confirm = true; note = ''; return render(); }
    if (act === 'foliono') { sheet.confirm = false; return render(); }
    if (act === 'folioyes') { folioSellAll(); return render(); }
    if (act === 'folioundo') { folioUndo(); return render(); }
    if (d.fsell) { folioSale([d.fsell]); return render(); }
    if (act === 'qopen') return open({ kind: 'quarter' });
    if (act === 'tour') return guideAgain();
    if (act === 'qcopy') { navigator.clipboard?.writeText(inviteLink()).catch(() => {}); note = 'invite link copied · it carries only your crew name and colour'; return render(); }
    if (act === 'qclaim') return claimCrew();
    if (d.bc) { sheet.bc = d.bc; return render(); }
    if (act === 'opensignup') return open({ kind: 'signup', tab: true });
    if (act === 'signup') return signup();
    if (act === 'reveal') return reveal();
    if (act === 'copy') { navigator.clipboard?.writeText(acct.address).catch(() => {}); note = 'address copied'; }
    if (sheet.kind === 'market' || d.msell) marketClick(d, act);
    if (estateClick(d)) return;
    // tools and outfits
    const tool = KIT.find(t => t.id === d.buy), sk = SKINS.find(s => s.id === d.skin);
    if (tool && pay(tool.price)) { me.kit.add(tool.id); note = `bought the ${tool.name.toLowerCase()}`; log(`you bought the <b>${tool.name}</b> · ${sol(tool.price)}`, 'green'); }
    if (sk) {
      if (me.skins.has(sk.id)) { me.look = me.look === sk.id ? 'you' : sk.id; note = me.look === 'you' ? 'back in green' : `wearing ${sk.name.toLowerCase()}`; }
      else if (pay(sk.price)) { me.skins.add(sk.id); me.look = sk.id; note = `bought ${sk.name.toLowerCase()}`; log(`you bought the <b>${sk.name}</b> outfit · ${sol(sk.price)}`, 'green'); }
    }
    const gr = GEAR.find(g => g.id === d.gear);
    if (gr) {
      if (me.gear.has(gr.id)) { me.wear.has(gr.id) ? me.wear.delete(gr.id) : me.wear.add(gr.id); note = `${gr.name.toLowerCase()} ${me.wear.has(gr.id) ? 'on' : 'off'}`; }
      else if (pay(gr.price)) { me.gear.add(gr.id); me.wear.add(gr.id); note = `bought the ${gr.name.toLowerCase()}`; log(`you bought the <b>${gr.name}</b> · ${sol(gr.price)}`, 'green'); }
    }
    if (d.wear) me.look = d.wear;
    // building, on your home or on a lot
    const target = sheet.kind === 'build' ? homeOf() : sheet.kind === 'plot' ? me.lots[sheet.p.key] : null;
    if (target && d.trade && sheet.kind === 'plot' && TRADES[d.trade] && target.tier < 0 && !target.trade && target.key !== me.homeKey && pay(TRADES[d.trade].price)) {
      target.trade = d.trade; target.t0 = Date.now();
      note = `${TRADES[d.trade].name.toLowerCase()} started`;
      log(`you started a <b>${TRADES[d.trade].name}</b> on lot ${target.n} · play coins`, 'gold');
    }
    if (target && act === 'tend' && target.trade) {
      if (Date.now() - (target.tend || 0) < TEND_MS) note = 'tended a moment ago, check back soon';
      else { const g = rentOf(target); target.tend = Date.now(); target.burst = clock; me.wallet += g; pop('+' + sol(g), '!#ffd95a'); note = `tended · +${sol(g)} now, a little more rent for ten minutes`; log(`you tended your <b>${nameOf(target)}</b> · +${sol(g)}`, 'green'); gain(2); }
    }
    if (target && !target.trade && d.tier && +d.tier > target.tier && pay(jump(target, +d.tier))) {
      target.tier = +d.tier; refreshSolids();
      note = `${TIERS[d.tier].name.toLowerCase()} built`;
      log(`you built a <b>${TIERS[d.tier].name}</b>${target === homeOf() ? ' at home' : ` on lot ${target.n}`}`, 'gold');
      if (Math.random() < 0.6) setTimeout(() => chat(pick(talkers()), pick(['saw the new build, clean', 'ok flex', 'neighbourhood value just went up', 'who is that building belong to?'])), 2000);
    }
    if (target && d.paint) target.paint = +d.paint;
    const deco = DECO.find(x => x.id === d.deco);
    if (target && deco && !target.deco.includes(deco.id) && pay(deco.price)) { target.deco.push(deco.id); note = `${deco.name.toLowerCase()} placed`; log(`you placed a <b>${deco.name}</b> on lot ${target.n}`, 'gold'); }
    const part = act === 'buydown', cost = (act === 'buylot' || part) && ask(sheet.p);
    if (cost && !me.lots[sheet.p.key] && pay(part ? cost * DOWN : cost)) {
      const p = sheet.p, first = !me.homeKey;
      me.lots[p.key] = { key: p.key, tier: -1, paint: 0, price: cost, owe: part ? cost * (1 - DOWN) : 0, deco: [], n: p.n, label: p.label };
      if (first) { me.homeKey = p.key; sheet.kind = 'home'; }
      note = (first ? 'the lot is yours · it is your home now' : 'the lot is yours') + (part ? ' · the rest comes out of its rent' : '');
      log(`you bought <b>LOT ${p.n}</b> in ${city.name} · ${p.label.toLowerCase()} · ${sol(cost)}${part ? ` · ${sol(cost * DOWN)} down` : ''}${first ? ' · your <b>HOME</b>' : ''}`, 'gold');
    }
    if (act === 'makehome') { me.homeKey = sheet.p.key; sheet.kind = 'home'; note = 'this is home now'; log(`lot ${sheet.p.n} in ${city.name} is your home now`, 'gold'); }
    // arcade
    if (d.game) { sheet.view = d.game; note = ''; render(); return $('pg')?.focus(); }
    if (act === 'arcade') { sheet.view = 'list'; note = ''; }
    if (act === 'guess') return pinGuess();
    if (act === 'stop') return sweetStop();
    if (act === 'newpin') { pinGame = newPin(); note = ''; render(); return $('pg')?.focus(); }
    if (act === 'newsweet') sweet = newSweet(), note = '';
    if (act === 'rename') rename();
    if (sheet.kind === 'person') {
      const n = sheet.v.owner.name;
      if (act === 'friend') { if (me.friends.delete(n)) note = ''; else { me.friends.add(n); note = 'friends now'; log(`you and <b>${n}</b> are friends now`, 'green'); } }
      if (act === 'talkto') { close(); if (!$('p-chat').classList.contains('open')) togglePop('p-chat'); $('say').value = '@' + n + ' '; return $('say').focus(); }
    }
    if (sheet.kind === 'home' && act === 'inside') return enterHome();
    if (sheet.kind === 'home' && act === 'sellhome') { sellLot(me.homeKey); save(); return close(); }
    if (sheet.kind === 'home' && act === 'withdraw') { me.wallet += me.stake; me.stake = 0; note = 'moved to your wallet'; }
    render(); hud();
  });
  function rename() {
    const v = ($('tag')?.value || '').toUpperCase().replace(/[^A-Z0-9_]/g, '').slice(0, 12);
    if (!v || v === me.tag) return;
    note = `you are ${v} now`; me.tag = v; render(); hud();
  }

  // ---------- keys ----------
  const TABKEYS = { KeyI: 'inv', KeyP: 'profile', KeyG: 'games', KeyB: 'build', KeyM: 'travel', KeyK: 'market', KeyL: 'estate' };
  const POPKEYS = { KeyC: 'p-chat', KeyO: 'p-board', KeyN: 'p-feed' };
  addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT') {
      if (e.code === 'Escape') e.target.blur();
      if (e.code === 'Enter' || e.code === 'NumpadEnter') ({ say, dn: claimCrew, pg: pinGuess, tag: rename, sup: signup, rp: reveal, lp: () => sheet?.kind === 'market' && (marketClick({}, 'mlist'), render()) })[e.target.id]?.();
      return;
    }
    if (busy) return;
    if (e.code.startsWith('Arrow') || e.code === 'Space' || e.code === 'Enter') e.preventDefault();
    if (e.code === 'Space' && !e.repeat && sheet?.view === 'sweet') return sweetStop();
    if (e.code === 'Escape') { if (sheet?.zoom) { sheet.zoom = null; note = ''; render(); } else if (sheet) close(); return; }
    if (!e.repeat) {
      if (TABKEYS[e.code]) return toggleTab(TABKEYS[e.code]);
      if (e.code === 'KeyH') return hideHud();
      if (e.code === 'KeyZ') return bigMap();
      if (POPKEYS[e.code]) return togglePop(POPKEYS[e.code]);
      if ((e.code === 'KeyT' || e.code === 'KeyE') && hello?.v) hello = null;
      if (e.code === 'KeyT') { e.preventDefault(); if (!$('p-chat').classList.contains('open')) togglePop('p-chat'); return $('say').focus(); }
      if (e.code === 'KeyE' || e.code === 'Enter') {
        if (sheet) return close();
        const n = near();
        if (n?.kind === 'chest') return openChest(n.ch);
        if (n?.kind === 'room') return roomAct(n.f);
        if (n) open(n);
        return;
      }
    }
    keys.add(e.code);
  });
  addEventListener('keyup', e => keys.delete(e.code));
  addEventListener('blur', () => keys.clear());

  // ---------- panels fold, H hides them all, and both stick ----------
  function saveUi() {
    const ids = sel => [...document.querySelectorAll(sel)].map(p => p.id);
    if (!fresh) localStorage.setItem(UI, JSON.stringify({ folded: ids('.panel.folded'), open: ids('.pop.open'), clean: document.body.classList.contains('clean') }));
  }
  function hideHud() {
    const on = document.body.classList.toggle('clean');
    $('hud').textContent = on ? 'SHOW · H' : 'HIDE · H';
    saveUi();
  }
  document.querySelectorAll('.panel .fold').forEach(b => b.addEventListener('click', () => { b.blur(); if (b.dataset.pop) return togglePop(b.dataset.pop); b.closest('.panel').classList.toggle('folded'); saveUi(); }));
  $('hud').addEventListener('click', e => { e.currentTarget.blur(); hideHud(); });
  if (!fresh) try {
    const ui = JSON.parse(localStorage.getItem(UI));
    ui?.folded.forEach(id => $(id)?.classList.add('folded'));
    ui?.open?.forEach(id => $(id)?.classList.add('open'));
    if (ui?.clean) hideHud();
    tabs();
  } catch {}
  $('say').addEventListener('focus', () => keys.clear());

  // ---------- first visit: the nearest resident says hello (council round 1) ----------
  // once only (a returning save skips it), it waits until no sheet is open, says plainly it is a bot,
  // and a soft blue ring marks the greeter until your first E or T, or a minute goes by
  let hello = loaded ? null : { at: 3 };
  function greet() {
    const d = v => Math.hypot(v.house.door[0] - me.x, v.house.door[1] - me.y), v = city.vaults.slice().sort((a, b) => d(a) - d(b))[0];
    if (!v) return (hello = null);
    hello = { v, until: clock + 60 };
    chat(v.owner.name, `hey ${(me.tag || 'runner').toLowerCase()}, welcome in. i'm a bot who lives here. walk up and press E to visit, or T to chat`);
  }

  // ---------- the rest of the world, ticking ----------
  let clock = 0, nextChat = 4, rentAt = 60, marketAt = 6, tendHinted = false;
  // once per visit, a plain nudge when a farm, workshop or orchard is ready to tend (no coins, no popup)
  function tendHint() {
    const l = !tendHinted && Object.values(me.lots).find(ready);
    if (!l) return null;
    tendHinted = true;
    const msg = `your ${nameOf(l).toLowerCase()} is ready to tend · walk to it and press E`;
    log(msg, 'dim');
    return msg;
  }
  function tick(dt) {
    clock += dt;
    // rent from what you built on your land
    if (clock >= rentAt) {
      rentAt = clock + 60;
      tendHint();
      // a lot bought with money down pays its own rent toward what is still owed first
      const rent = Object.values(me.lots).reduce((a, l) => { const r = rentOf(l), t = Math.min(l.owe || 0, r); if (t) l.owe -= t; return a + r - t; }, 0);
      if (rent) { me.wallet += rent; log(`rent came in from your land · +${sol(rent)}`, 'green'); }
    }
    // the market, and bounties you are working
    if (clock >= marketAt) { marketAt = clock + 6 + Math.random() * 6; marketTick(); }
    for (const j of me.jobs.slice()) if (me.stats[j.stat] - j.base >= j.n) {
      me.jobs.splice(me.jobs.indexOf(j), 1);
      me.wallet += j.reward; if (people[j.by]) people[j.by].wallet -= j.reward;
      pop('+' + sol(j.reward), '!#ffd95a'); gain(10);
      log(`bounty done for ${esc(j.by)} · ${esc(j.text)} · +${sol(j.reward)}`, 'gold');
    }
    if (clock >= nextChat) { nextChat = clock + 7 + Math.random() * 12; chat(pick(talkers()), chatLine(LINES, true)); }
    if (councilQ.length && clock >= nextCouncil) { const l = councilQ.shift(); nextCouncil = clock + 5 + Math.random() * 4; chat(aiName(l.who), l.text, 'ai'); spoke[aiName(l.who)] = clock; }
    quarterTick(dt); postcardTick();
    if (hello && !hello.v && clock >= hello.at && !sheet && !inside()) greet();
    if (hello?.v && clock > hello.until) hello = null;
    if (me.ping && Math.hypot(me.x - me.ping.x, me.y - me.ping.y) < 18) { log(`you reached the ping · ${me.ping.label}`, 'dim'); me.ping = null; }
  }

  // ---------- drawing what moves ----------
  const cache = {};
  const figure = (team, pose, sc, gear = []) => cache[[team, pose, sc, gear]] ||= operator(team, pose, gear, sc);
  function chip(sx, sy, str, edge, col = '#ffffff') {
    const w = textBits(str, 8, 700).w + 10, x = Math.round(sx - w / 2);
    panel(x, Math.round(sy), w, 15, edge);
    text(x + 5, Math.round(sy) + 2, str, col, { weight: 700 });
  }
  function ghost(s, cx, footY, col) {
    const x0 = Math.round(cx - s.w / 2), y0 = Math.round(footY - s.h);
    for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (s.g[y][x] && (x + y) % 2 === 0) put(x0 + x, y0 + y, col, 0);
  }
  function shadow(sx, sy, rx) {
    for (let j = -3; j <= 3; j++) for (let i = -rx; i <= rx; i++) if ((i / rx) ** 2 + (j / 3) ** 2 < 1) blend(sx + i, sy + j, '#000000', 0.5);
  }
  function ring(sx, sy, rx, col) {
    for (let a = 0; a < 6.29; a += 1.4 / rx) put(sx + Math.cos(a) * rx, sy + Math.sin(a) * rx * 0.5, col, 1);
  }
  const NONE = [], penthouse = t => t === 2 || t === 3;
  const tallOf = (T, s) => Math.max(14, Math.round(T.h * (0.45 + 0.55 * s / 48)));
  const lotTop = (st, s = 48) => !TIERS[st.tier] ? 4 : 2 + tallOf(TIERS[st.tier], s) +(penthouse(st.tier) ? 10 : 0) + (st.tier === 3 ? 18 : 0);
  // a lambo: low wedge, dark glass, glowing lights. side = long way along y
  function lambo(x, y, col, side) {
    const L = 24, W = 11, dx = side ? W : L, dy = side ? L : W, at = (a, b) => side ? [x + b, y + a] : [x + a, y + b];
    box(x, y, 0, dx, dy, 1, '#07070c');
    for (const a of [3, L - 8]) { const [wx, wy] = at(a, -1); box(wx, wy, 0, side ? W + 2 : 5, side ? 5 : W + 2, 3, '#1a1a22', '#111118', '#0a0a10'); }
    box(x, y, 2, dx, dy, 3, (u, v) => (side ? u : v) === 5 ? shade(col, 1.35) : col, shade(col, 0.8), shade(col, 0.6));
    const [gx, gy] = at(8, 2);
    box(gx, gy, 5, side ? 7 : 9, side ? 9 : 7, 3, '#1a2a4a', '#0d1830', '#0a1222');
    for (const b of [1, W - 2]) { const [hx, hy] = P(...at(L, b), 3); put(hx, hy, '!#fff4c0'); put(hx + 1, hy, '!#fff4c0'); const [tx, ty] = P(...at(0, b), 3); put(tx, ty, '!#ff3b4f'); }
  }
  const LAMBO = ['#ff3b4f', '#ffd95a', '#14f195', '#ff8a3a', '#b8a8ff'];
  function chest(ch) {
    const x = ch.x - 4, y = ch.y - 3;
    box(x, y, 0, 8, 6, 5, '#6a4422', (u, v) => v > 3 ? '#8a5a2a' : u === 4 && v > 1 ? '!#ffd95a' : '#6a4422', '#4a2e16');
    box(x, y, 5, 8, 6, 2, ch.gold ? '!#ffd95a' : '#a87a3a', ch.gold ? '!#e8b030' : '#8a5a2a', ch.gold ? '#b9801a' : '#6a4422');
    if ((clock + ch.x / 50) % 2.4 < 0.3) { const [sx, sy] = P(ch.x, ch.y, 10); put(sx, sy - 2, '!#ffffff'); put(sx - 1, sy - 2, '!#fff0b0'); put(sx + 1, sy - 2, '!#fff0b0'); put(sx, sy - 3, '!#fff0b0'); }
  }

  // a building you own, drawn live so every upgrade shows the moment you buy it
  // the allotment (round 8): farm rows that grow, a workshop with smoke, an orchard hung with lanterns
  function drawTrade(g, st, trim) {
    const s = g.size, k = st.trade, since = (Date.now() - (st.tend || st.t0 || Date.now())) / 1000;
    const stage = since > 100 ? 2 : since > 50 ? 1 : 0;
    if (k === 'farm') {
      box(g.x + 2, g.y + 2, 2, s - 4, s - 4, 1, (u, v) => hash(u / 2 | 0, v / 2 | 0, 41) > 0.7 ? '#5a4030' : '#4a3422', '#3a2a1c', '#2a1e14');
      const rows = Math.max(2, (s - 22) / 7 | 0);
      for (let r = 0; r < rows; r++) {
        const ry = g.y + 6 + r * 7, hgt = [2, 4, 7][stage];
        box(g.x + 6, ry, 3, s - 24, 3, hgt, (u, v) => stage === 2 && hash(u / 3 | 0, r, 42) > 0.75 ? '#ffd95a' : stage === 0 ? '#5f8f3a' : '#4fae48', stage === 0 ? '#3d5f26' : '#2f7a34', '#235c28');
      }
      box(g.x + s - 15, g.y + 4, 2, 11, 11, 9, '#c4364a', '#8a3a30', '#6a2a22');
      box(g.x + s - 13, g.y + 4, 2, 4, 1, 5, '!#ffcf70');
    } else if (k === 'workshop') {
      box(g.x + 6, g.y + 6, 2, s - 18, s - 18, 16, '#59617c', '#3b4560', '#2e3650');
      box(g.x + 8, g.y + 6, 2, 8, 1, 9, '!#ff9a3a');
      box(g.x + s - 16, g.y + 8, 18, 4, 4, 14, '#7a4a3a', '#5a3428', '#3e241c');
      const [cx, cy] = P(g.x + s - 14, g.y + 10, 32);
      for (let i = 0; i < (tended(st) ? 11 : 5); i++) { const t = (clock * 0.7 + i / (tended(st) ? 11 : 5)) % 1; put(cx + Math.sin(clock + i) * 2 + t * 3, cy - t * 14, shade('#8a93ad', 1 - t * 0.5)); }
      if (clock % 0.9 < 0.2) { const [sx, sy] = P(g.x + 10, g.y + 4, 4); put(sx, sy, '!#ffd95a'); put(sx + 1, sy - 1, '!#ff9a3a'); }
    } else {
      box(g.x + 2, g.y + 2, 2, s - 4, s - 4, 1, (u, v) => hash(u / 3 | 0, v / 3 | 0, 43) > 0.55 ? '#2a5c40' : '#1f4e36', '#1a4230', '#143626');
      const at = [[0.28, 0.28], [0.7, 0.3], [0.3, 0.7], [0.7, 0.72]];
      for (const [i, [fx, fy]] of at.entries()) {
        const tx = g.x + fx * s - 3, ty = g.y + fy * s - 3;
        box(tx + 2, ty + 2, 3, 2, 2, 8, '#6a4a2a', '#4a3220', '#3a2618');
        box(tx - 1, ty - 1, 10, 8, 8, 8, '#3f8f4a', '#2f7040', '#235c32');
        box(tx + 1, ty + 7, 12, 2, 1, 2, stage === 2 ? (i % 2 ? '!#ff7a4a' : '!#ffd95a') : stage === 1 ? '!#ff8ab8' : '#3f8f4a');
        const [fxp, fyp] = P(tx + 3, ty + 3, 22);
        put(fxp + Math.sin(clock * 1.3 + i * 2) * 7, fyp + Math.cos(clock * 1.7 + i) * 5, clock % 2 < 1.5 ? '!#d8ff7a' : '#5a7a3a');
      }
    }
    if (ready(st)) { const bob = calm ? 0 : Math.sin(clock * 3) * 2; box(g.x + s / 2 - 2, g.y + s / 2 - 2, 24 + bob, 4, 4, 4, '!#ffd95a'); }
    if (sparkling(st)) { const [bx, by] = P(g.x + s / 2, g.y + s / 2, 6); for (let i = 0; i < 8; i++) { const t = (clock - st.burst) / 1.4; put(bx + (i - 3.5) * 3, by - t * (14 + i * 2), t < 0.8 ? '!#ffd95a' : '#a8903a'); } }
    if (tended(st)) { box(g.x + 1, g.y + s - 3, 2, 2, 2, 14, '#59617c'); box(g.x, g.y + s - 4, 16, 4, 4, 2, '!#fff0c0'); }
  }
  function drawLot(g, st, glow, home) {
    const s = g.size, deco = st.deco || NONE, trim = deco.includes('trim') ? '!#ffd95a' : '!' + glow, coat = PAINT[st.paint];
    if (deco.includes('garden')) box(g.x, g.y, 0, s, s, 2, (u, v) => hash(u / 3 | 0, v / 3 | 0, 9) > 0.9 ? '#ff7ab8' : hash(u / 4 | 0, v / 4 | 0, 8) > 0.5 ? '#1f4e36' : '#2a5c40', '#1a4230', '#143626');
    else box(g.x, g.y, 0, s, s, 2, (u, v) => u < 2 || v < 2 || u > s - 2 || v > s - 2 ? shade(trim, 0.55) : '#2b3144', '#262c40', '#1c2130');
    if (deco.includes('garden')) box(g.x + s - 9, g.y + 2, 2, 7, 7, 7, '#2f6a48', '#1f4e36', '#143626');
    if (st.trade) return drawTrade(g, st, trim);
    const T = TIERS[st.tier];
    if (!T) return;
    const w = Math.round(s * T.w), x = g.x + (s - w >> 1), y = g.y + (s - w >> 1);
    const wall = (ww, h, k, door) => (u, v) => {
      if (v > h - 3) return trim;
      if (door && Math.abs(u - ww / 2) < 4 && v < 11) return Math.abs(u - ww / 2) > 3 || v > 10 ? trim : '#05060a';
      if (u > 2 && u < ww - 2 && v > 3 && v < h - 4 && mod(u, 8) > 2 && mod(u, 8) < 6 && mod(v, 9) > 3 && mod(v, 9) < 8) return hash(u / 8 | 0, v / 9 | 0, g.x + st.tier) > 0.3 ? '!#ffcf70' : '#0a0d16';
      return shade(coat, k);
    };
    const roof = ww => (u, v) => u < 2 || v < 2 || u > ww - 3 || v > ww - 3 ? trim : shade(coat, 1.35);
    const th = tallOf(T, s);
    box(x, y, 2, w, w, th, roof(w), wall(w, th, 1, true), wall(w, th, 0.66));
    let top = 2 + th;
    if (penthouse(st.tier)) {
      const w2 = w * 0.55 | 0, x2 = x + (w - w2 >> 1), y2 = y + (w - w2 >> 1);
      box(x2, y2, top, w2, w2, 10, roof(w2), wall(w2, 10, 1), wall(w2, 10, 0.66)); top += 10;
    }
    if (st.tier === 3) {
      box(x + w / 2 - 1, y + w / 2 - 1, top, 2, 2, 18, '#8a93ad');
      if (clock % 1.2 < 0.6) box(x + w / 2 - 1, y + w / 2 - 1, top + 18, 2, 2, 2, trim);
      top += 18;
    }
    if (deco.includes('lamp')) for (const [lx, ly] of [[g.x + 1, g.y + s - 3], [g.x + s - 3, g.y + 1]]) { box(lx, ly, 2, 2, 2, 16, '#59617c'); box(lx - 1, ly - 1, 18, 4, 4, 2, '!#fff0c0'); }
    if (deco.includes('fountain')) {
      const fx = g.x + 3, fy = g.y + s - 7;
      box(fx, fy, 2, 6, 6, 3, '#59617c'); box(fx + 1, fy + 1, 5, 4, 4, 1, '#4da8ff');
      const [px, py] = P(fx + 3, fy + 3, 6);
      for (let k = 0; k < 6; k++) put(px + Math.sin(clock * 5 + k) * 2, py - k - (clock * 8 + k) % 3, '#bfe6ff');
    }
    if (deco.includes('statue')) { const [px, py] = P(g.x + s - 5, g.y + s - 4, 2); stamp(figure('gold', 'stand', 0.42), px, py); }
    if (deco.includes('sign') && home) { const [px, py] = P(x + w / 2, y + w, 2 + th * 0.62); text(px, py - 4, me.tag, clock % 2 < 1.7 ? '!#ff4fd8' : '#5a1a4a', { weight: 700, align: 'center' }); }
    if (deco.includes('beacon')) {
      const [bx, by] = P(x + w / 2, y + w / 2, top), a = 0.32 + Math.sin(clock * 3) * 0.12;
      for (let k = 0; k < 150; k++) for (let i = -1; i <= 1; i++) blend(bx + i, by - k, i ? glow : '#ffffff', a * (1 - k / 150) * (i ? 0.6 : 1));
    }
  }

  // five lamps, one per agent. each warms up for a few seconds when its agent speaks; while a round runs they breathe together;
  // when a round ships, one soft ring spreads over the plaza. nothing else moves.
  const LAMPS = [['LUMEN', '#ffd95a'], ['GRAIN', '#14f195'], ['TIDE', '#4da8ff'], ['LEDGER', '#ff8a3a'], ['THREAD', '#ff4fd8']];
  function drawBeacon(x, y) {
    shadow(...P(x, y, 0), 9);
    box(x - 7, y - 7, 0, 14, 14, 4, '#2a3045', '#1c2133', '#141826');
    box(x - 3, y - 3, 4, 6, 6, 44, '#3a4260', '#262c44', '#1a1f33');
    box(x - 4, y - 4, 48, 8, 8, 2, '#59617c', '#3a4158', '#262c40');
    LAMPS.forEach(([who, col], i) => {
      const z = 9 + i * 8, lit = clock - (spoke[who] ?? -99) < 5, hum = liveNow.on ? 0.55 + 0.45 * Math.sin(clock * 3 + i * 1.26) : 0;
      const c = lit || hum > 0.7 ? '!' + col : shade(col, 0.5 + hum * 0.3);
      for (const [ox, oy] of [[3, 3], [-3, 3]]) { const [lx, ly] = P(x + ox, y + oy, z); for (let j = 0; j < 3; j++) for (let k = 0; k < 2; k++) put(lx + (ox < 0 ? -1 : 0) + k, ly - j, c); }
    });
  }
  function beaconGlow(px, py) {
    const t = clock - liveNow.flare;
    if (t >= 0 && t < 4) ring(px, py - 2, 8 + t * 34, '!#ffd95a');
    if (liveNow.on) for (let k = 0; k < 40; k += 3) if ((k + (clock * 14 | 0)) % 9 < 5) put(px, py - 56 - k, '!#ffe9a8');
  }
  function draw(view) {
    const seen = (sx, sy, m = 60) => sx > view[0] - m && sx < view[2] + m && sy > view[1] - m && sy < view[3] + m * 3;
    const spot = near(), layer = [], chips = [];
    if (inside()) roomBits(spot, chips); else {
    for (const v of city.vaults) {
      const [dx, dy] = v.house.door, [sx, sy] = P(dx, dy, 0);
      if (!seen(sx, sy)) continue;
      layer.push([dx + 8 + dy, () => { shadow(sx + 16, sy, 6); stamp(figure(v.look, 'stand', 0.42, v.gear), sx + 16, sy + 1); }]);
      const h = v.house;
      if (h.mansion) layer.push([h.x + h.y + 57 + 44 + 21, () => lambo(h.x + 57, h.y + 30, LAMBO[h.x / PITCH & 3 | (h.y / PITCH & 1)] || LAMBO[0], true)]);
      chips.push(() => {
        if (spot && spot.v === v) ring(sx, sy - 4, 12 + Math.sin(clock * 6) * 2, '!#ffd95a');
        else if (hello?.v === v) ring(sx, sy - 4, 13 + Math.sin(clock * 2.5) * 3, '!#8fd3ff');
        const [bx, by] = P(v.house.x + 26, v.house.y + 26, v.house.h + 34 + Math.sin(clock * 2 + v.house.x) * 2);
        for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) if (Math.abs(i) + Math.abs(j) <= 4) put(bx + i, by + j, me.friends.has(v.owner.name) ? '!#7dffb0' : '!#ffd95a');
        if (Math.hypot(me.x - dx, me.y - dy) < 110) chip(bx, by - 22, v.owner.name, '#ffd95a', '#ffffff');
      });
    }
    // your home and the lots
    for (const g of city.plots) {
      const st = me.lots[g.key], home = g.key === me.homeKey, [cx, cy] = P(g.x + g.size / 2, g.y + g.size / 2, 0);
      if (!seen(cx, cy, 160)) continue;
      if (st) layer.push([g.x + g.y + g.size, () => drawLot(g, st, home ? '#14f195' : '#7cffc4', home)]);
      if (st && st.tier >= 0 && has('lambo')) layer.push([g.x + g.y + g.size * 2 + 22, () => lambo(g.x + 2, g.y + g.size + 1, home ? '#ffd95a' : '#ff3b4f', false)]);
      const [tx, ty] = P(g.x + g.size / 2, g.y + g.size / 2, (st ? lotTop(st, g.size) : 4) + 22);
      chips.push(() => {
        if (spot && spot.p === g) { const [sx, sy] = P(...g.door, 0); ring(sx, sy - 4, 12 + Math.sin(clock * 6) * 2, '!#14f195'); }
        if (Math.hypot(me.x - g.door[0], me.y - g.door[1]) > 110) return;
        if (home) chip(tx, ty, `${me.tag}'S ${homeTier()} · ${me.stake.toFixed(1)}`, '#14f195');
        else chip(tx, ty, st ? chipLabel(st) : `${g.tag} LOT · ${g.price.toFixed(1)}`, st ? '#14f195' : '#b9823e', st ? '#ffffff' : '#ffe0a0');
      });
    }
    if (spot && spot.s) chips.push(() => { const [sx, sy] = P(...door(spot.s), 0); ring(sx, sy - 4, 14 + Math.sin(clock * 6) * 2, spot.s.col); });
    for (const ch of city.chests) {
      const [sx, sy] = P(ch.x, ch.y, 0);
      if (!seen(sx, sy)) continue;
      layer.push([ch.x + ch.y + 7, () => { shadow(sx, sy + 1, 5); chest(ch); }]);
      if (spot && spot.ch === ch) chips.push(() => ring(sx, sy, 9 + Math.sin(clock * 6), '!#ffd95a'));
    }
    }
    if (!inside() && city.beacon) {
      const [bx, by] = city.beacon, [px, py] = P(bx, by, 0);
      if (seen(px, py, 80)) {
        layer.push([bx + by + 8, () => drawBeacon(bx, by)]);
        if (spot && spot.kind === 'council') chips.push(() => ring(px, py - 4, 16 + Math.sin(clock * 6) * 2, '!#ffd95a'));
        chips.push(() => beaconGlow(px, py));
      }
    }
    if (!inside() && city.quarter) {
      const [qx, qy] = city.quarter, [px, py] = P(qx, qy, 0);
      guideDraw(layer, chips);
      if (quarterPath()) chips.push(drawPath);
      if (seen(px, py, 120)) {
        const crowd = city.vaults.slice(0, 6), c0 = crewInfo(0), crews = [c0[2] === false ? ['YOUR CREW', '#2a3045'] : [c0[0], c0[1]], ...CREWS];
        qstat.marks = 0;
        const hands = choreoNow().hands;
        layer.push([qx + qy - 120, () => drawQuarter(qx, qy)]);
        layer.push([qx + qy - 36, () => drawStage(qx, qy, crowd[5]?.look)]);
        layer.push([qx + qy + 90, () => drawFarewell(qx, qy)]);
        [[-54, 12, '#ff8a3a'], [54, 14, '#4da8ff']].forEach(([ox, oy, col]) => layer.push([qx + ox + qy + oy, () => drawStall(qx + ox, qy + oy, col, eventNow() === 'MARKET NIGHT')]));
        layer.push([qx + qy + 20, () => drawGlowPillar(qx + 52, qy - 20, city.glow || 0)]);
        crews.forEach(([nm, col], i) => { const bx = qx - 42 + i * 28, by = qy + 34; layer.push([bx + by, () => drawBanner(bx, by, col, i > 0 || c0[2] !== false)]); });
        city.crowd.forEach((w, i) => { const v = crowd[i]; if (!v) return; const [fx, fy] = P(qx + w.x, qy + w.y, 1), bob = (w.mv ? Math.abs(Math.sin(clock * 10 + i)) * 2 | 0 : Math.abs(Math.sin(clock * 3 + i * 1.7)) * 1.5 | 0) + ((hands || applause()) ? Math.abs(Math.sin(clock * 7 + i)) * 4 | 0 : 0) + (residentDawn() && !w.mv ? Math.abs(Math.sin(clock * 2.2 + i * 1.3)) * 2 | 0 : 0);
          const sit = sitting(w, i) ? 4 : 0;
          layer.push([qx + w.x + qy + w.y + 6, () => { shadow(fx, fy, 6); stamp(figure(v.look, (w.mv && w.dy < 0) || (w.fin && !w.mv) ? 'back' : 'stand', 0.42), fx, fy - bob + sit); aiMark(fx, fy - 30 - bob + sit);
            if (residentNight().lantern) { const sw = calm ? 0 : Math.round(Math.sin(clock * 2 + i) * 1.5), lx = fx + 9 + sw, ly = fy - 12 - bob + sit; for (let r = 3; r < 8; r++) blend(lx, ly + r, '#ffd95a', 0.1 * (1 - r / 8)); put(lx, ly - 1, '#59617c'); for (let j = 0; j < 3; j++) for (let k = 0; k < 2; k++) put(lx + k - 0, ly + j, '!#ffe9a8'); blend(lx + 1, ly + 1, '#ffd95a', 0.2); } }]);
          if (Math.hypot(me.x - (qx + w.x), me.y - (qy + w.y)) < 26) chips.push(() => chip(fx, fy - 34, `AI · ${v.owner.name}${sit ? ' · LATE, ISN\'T IT? (I\'M A BOT)' : ''}`, '#8fd3ff')); });
        chips.push(() => {
          const [cx, cy] = P(qx, qy - 40, 44);
          const dq = Math.hypot(me.x - qx, me.y - qy); if (dq < 150 && dq > 70) chip(cx, cy - 8, `THE QUARTER · ${evLabel()} · ${hourWord()}`, '#ffd95a');
          if (quarterCaption() && dq < 150) chip(cx, cy + (dq > 70 ? 10 : -8), quarterCaption(), '#8fd3ff');
          const ft = clock - stampFx.t0;
          if (ft >= 0 && ft < 1.6) { ring(px, py - 6, 14 + ft * 70, '!#ffd95a'); ring(px, py - 6, 8 + ft * 46, '!#ffffff'); for (let k = 0; k < 14; k++) { const a = k * 0.449 + ft, r = 10 + ft * 56 * (0.6 + (k % 3) * 0.2); put(px + Math.cos(a) * r, py - 6 + Math.sin(a) * r * 0.5 - ft * 8, k % 2 ? '!#ffe9a8' : '!#ffd95a'); } }
          if (spot && spot.kind === 'quarter') ring(px, py - 4, 60 + Math.sin(clock * 6) * 2, '!#ffd95a');
          crews.forEach(([nm, col], i) => { if (Math.hypot(me.x - (qx - 42 + i * 28), me.y - (qy + 34)) > 18) return; const [bx, by] = P(qx - 42 + i * 28, qy + 34, 40); chip(bx, by, i === 0 && c0[2] === false ? 'CLAIM A BANNER · E' : i === 0 && c0[2] === 'invite' ? nm + ' · INVITE' : nm, col); });
        });
      }
    }
    // you
    const [sx, sy] = P(me.x, me.y, 0), bob = me.moving ? Math.abs(Math.sin(clock * 12)) * 2 | 0 : 0, body = figure(me.look, me.up ? 'back' : 'stand', 0.5, [...me.wear].sort());
    layer.push([me.x + me.y + 6, () => { shadow(sx, sy, 8); ring(sx, sy, 10, '!' + TEAM[me.look].glow); stamp(body, sx, sy + 1 - bob); }]);
    over.z = 1e9; ghost(body, sx, sy - bob, TEAM[me.look].glow);
    layer.sort((a, b) => a[0] - b[0]).forEach(([z, f]) => { over.z = z; f(); });
    over.z = 1e9;
    chips.forEach(f => f());
    if (walkTo) { const [wx, wy] = P(walkTo.x, walkTo.y, 0); ring(wx, wy, 5 + Math.sin(clock * 8) * 1.5, '!#ffd95a'); }
    // the ping: a pillar where it is, an arrow by you that points there
    if (me.ping) {
      const [px, py] = P(me.ping.x, me.ping.y, 0), t = clock * 1.5 % 1;
      ring(px, py, 4 + t * 12, '!#ff4fd8');
      for (let k = 0; k < 46; k++) if ((k + (clock * 30 | 0)) % 6 < 4) put(px, py - 4 - k, '!#ff4fd8');
      for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (Math.abs(i) + Math.abs(j) <= 3) put(px + i, py - 54 + j, '!#ff9be8');
      const a = Math.atan2(py - sy, px - sx), d = Math.hypot(me.x - me.ping.x, me.y - me.ping.y);
      if (Math.hypot(px - sx, py - sy) > 40) {
        const ox = sx + Math.cos(a) * 26, oy = sy - 14 + Math.sin(a) * 18;
        for (let k = -3; k <= 3; k++) { const b = a + Math.PI * 0.8 * Math.sign(k || 1); for (let n = 0; n < 2; n++) put(ox + Math.cos(b) * Math.abs(k) + n, oy + Math.sin(b) * Math.abs(k), '!#ff4fd8'); }
        text(ox, oy + 6, `${Math.round(d / 10)}M`, '!#ff9be8', { weight: 700, align: 'center' });
      }
    }
    for (const f of floats) {
      const k = clock - f.t0, [fx, fy] = P(f.x, f.y, f.z + k * 18);
      if (k < 2.2) text(fx, fy, f.str, f.col, { weight: 700, align: 'center' });
    }
    while (floats.length && clock - floats[0].t0 > 2.2) floats.shift();
  }

  // ---------- heads-up display ----------
  const mini = $('mini').getContext('2d');
  function hud() {
    const L = lvl(), into = me.xp - need(L), span = need(L + 1) - need(L);
    const hh = hourNow(), pad = v => String(v).padStart(2, '0');
    $('sky').innerHTML = `${hourWord()}<span class="hm"> ${pad(Math.floor(hh))}:${pad(Math.floor(hh % 1 * 60))}</span>`;
    $('wallet').textContent = sol(me.wallet);
    $('lvl').textContent = 'LVL ' + L;
    $('xpfill').style.width = into / span * 100 + '%';
    $('xptxt').textContent = `${into}/${span} XP`;
    const b = board(), r = b.findIndex(p => p.me);
    const li = (p, i) => `<li class="${p.me ? 'me' : ''}"><span>${i + 1}</span><b>${esc(p.name)}${p.me ? ' · ' + homeTier() : ''}</b><em>${p.total.toFixed(1)}</em></li>`;
    $('board').innerHTML = b.slice(0, 6).map(li).join('') + (r >= 6 ? li(b[r], r) : '');
  }
  function minimap() {
    if (mini.canvas.width !== city.map.width || mini.canvas.height !== city.map.height) { mini.canvas.width = city.map.width; mini.canvas.height = city.map.height; }
    mini.drawImage(city.map, 0, 0);
    const k = MAPW / W, dot = (x, y, col, r = 2) => { const [sx, sy] = P(x, y, 0); r *= DS; mini.fillStyle = col; mini.fillRect(sx * k - r, sy * k - r, r * 2, r * 2); };
    for (const v of city.vaults) dot(...v.house.door, '#ffd95a');
    for (const p of city.plots) dot(...p.door, p.key === me.homeKey ? '#14f195' : me.lots[p.key] ? '#7cffc4' : '#b9823e', p.key === me.homeKey ? 3 : 1.5);
    for (const s of STORES) dot(...door(s), s.col.slice(1), 2.5);
    if (city.quarter) {
      // the quarter on the map (pass 8): a ring in tonight's event colour that breathes, a gold dot once you have its stamp, and its name
      const [qx, qy] = city.quarter, [mx, my] = P(qx, qy, 0), lamp = lampNow();
      mini.strokeStyle = lamp; mini.lineWidth = 1.5 * DS; mini.beginPath(); mini.arc(mx * k, my * k, (5 + clock * 3 % 1 * 6) * DS, 0, 7); mini.stroke();
      dot(qx, qy, me.stamps.has(city.id) ? '#ffd95a' : '#ff4fd8', 3.5);
      mini.fillStyle = '#ffffff'; mini.font = `${7 * DS}px monospace`; mini.textAlign = 'center'; mini.fillText(`QUARTER · ${eventNow()}`, mx * k, my * k - 9 * DS);
    }
    if (has('detector')) for (const ch of city.chests) dot(ch.x, ch.y, ch.gold ? '#ffd95a' : '#e8c080', 1.5);
    if (me.ping) { const [px, py] = P(me.ping.x, me.ping.y, 0); mini.strokeStyle = '#ff4fd8'; mini.lineWidth = 1.5 * DS; mini.beginPath(); mini.arc(px * k, py * k, (3 + clock * 4 % 3) * DS, 0, 7); mini.stroke(); }
    const you = outside || me;
    if (clock % 0.8 < 0.55) dot(you.x, you.y, '#ffffff', 2);
  }

  // ---------- NIGHTFALL (round 9): the sky follows your clock, over the whole city ----------
  // dawn and dusk blush warm, the day lifts the dark city with sunlight, cloud shadows slide over the streets and long light shafts
  // lean through them; at night the city turns moonlit, mist drifts low and fireflies (warm motes) wake. rain, embers and snow still fall on top.
  const DAYC = { neon: '#9fd0ff', sun: '#ffd9a0', frost: '#eaf6ff' }, WARMC = { neon: '#ff7ac8', sun: '#ff8a3a', frost: '#ffb59a' };
  function skyGrade(n = nightness(), id = 'neon') {
    const warm = 4 * n * (1 - n), day = 1 - n;
    return { n, warm, day, dayA: 0.46 * day * day, warmA: 0.34 * warm, moonA: 0.16 * n * n, shade: 0.4 * n, clouds: 0.22 * day, shafts: 0.12 * Math.max(day * day, warm), motes: Math.round(34 * n * n), sun: id === 'sun' ? 0.5 * Math.max(0, warm * 1.2 - 0.1) : 0, aurora: id === 'frost' ? 0.2 * Math.max(0, n * n * n) : 0, haze: id === 'neon' ? 0.16 * n * n : 0, mist: 0.11 * n, dayC: DAYC[id] || DAYC.neon, warmC: WARMC[id] || WARMC.neon };
  }
  // pass 1: lamps and windows switch on one by one as dusk deepens, and go out one by one at dawn (each has its own hash delay)
  const lampOn = (i, n) => calm ? (n > 0.5 ? 1 : 0) : clamp01((n - 0.06 - hash(i, 77) * 0.6) / 0.25);
  const lampsLit = (n = nightness()) => (city.glows || []).reduce((a, g, i) => a + (lampOn(i, n) > 0.5 ? 1 : 0), 0);
  const glowSprites = {};
  const glowSprite = c => glowSprites[c] || (glowSprites[c] = (() => { const k = document.createElement('canvas'); k.width = k.height = 48; const g = k.getContext('2d'), r = g.createRadialGradient(24, 24, 0, 24, 24, 24), col = c.map(Math.round).join(','); r.addColorStop(0, `rgba(${col},0.9)`); r.addColorStop(0.35, `rgba(${col},0.35)`); r.addColorStop(1, `rgba(${col},0)`); g.fillStyle = r; g.fillRect(0, 0, 48, 48); return k; })());
  function lampsPaint(n, w, h) {
    if (n < 0.06 || !city.glows || !cam) return;
    sky.globalCompositeOperation = 'lighter';
    city.glows.forEach((L, i) => {
      const a = lampOn(i, n); if (a <= 0) return;
      const x = L[0] * ZOOM + cam[0], y = L[1] * ZOOM + cam[1], r = L[2] * ZOOM * 1.1;
      if (x < -r || y < -r || x > w + r || y > h + r) return;
      sky.globalAlpha = 0.5 * a; sky.drawImage(glowSprite(L[3]), x - r, y - r, r * 2, r * 2);
    });
    sky.globalAlpha = 1; sky.globalCompositeOperation = 'source-over';
  }
  let lastGrade = null;
  function skyPaint(t, w, h) {
    const g = lastGrade = skyGrade(nightness(), city.id), K = calm ? 0 : t;
    const wash = (col, a, op) => { if (a < 0.004) return; sky.globalCompositeOperation = op; sky.globalAlpha = a; sky.fillStyle = col; sky.fillRect(0, 0, w, h); };
    wash(g.dayC, g.dayA, 'screen'); wash(g.warmC, g.warmA, 'screen'); wash('#27439a', g.moonA, 'screen');
    if (g.shade > 0.004) {   // the corners fall into dark at night
      const v = sky.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.hypot(w, h) * 0.58);
      v.addColorStop(0, 'rgba(4,6,20,0)'); v.addColorStop(1, 'rgba(4,6,20,' + g.shade + ')');
      sky.globalCompositeOperation = 'source-over'; sky.globalAlpha = 1; sky.fillStyle = v; sky.fillRect(0, 0, w, h);
    }
    if (g.clouds > 0.01) for (let i = 0; i < 6; i++) {   // soft cloud shadows drifting on the wind
      const r = 120 + hash(i, 81) * 140, x = mod(hash(i, 82) * (w + 2 * r) + K * (9 + hash(i, 83) * 9), w + 2 * r) - r, y = hash(i, 84) * h + Math.sin(K * 0.05 + i) * 20;
      const c = sky.createRadialGradient(x, y, 0, x, y, r); c.addColorStop(0, 'rgba(8,14,50,' + g.clouds + ')'); c.addColorStop(1, 'rgba(8,14,50,0)');
      sky.globalCompositeOperation = 'source-over'; sky.globalAlpha = 1; sky.fillStyle = c; sky.save(); sky.translate(x, y); sky.scale(1.7, 1); sky.translate(-x, -y); sky.fillRect(x - r, y - r, 2 * r, 2 * r); sky.restore();
    }
    if (g.shafts > 0.01) for (let i = 0; i < 4; i++) {   // long light shafts leaning across the screen
      const x = mod(hash(i, 85) * (w + 400) + K * 5, w + 400) - 200, bw = 50 + hash(i, 86) * 70, a = g.shafts * (0.6 + 0.4 * Math.sin(K * 0.4 + i * 2));
      const L = sky.createLinearGradient(x, 0, x + bw, 0); L.addColorStop(0, 'rgba(255,240,200,0)'); L.addColorStop(0.5, 'rgba(255,240,200,' + a + ')'); L.addColorStop(1, 'rgba(255,240,200,0)');
      sky.globalCompositeOperation = 'screen'; sky.globalAlpha = 1; sky.fillStyle = L; sky.beginPath(); sky.moveTo(x + h * 0.5, 0); sky.lineTo(x + h * 0.5 + bw, 0); sky.lineTo(x + bw, h); sky.lineTo(x, h); sky.fill();
    }
    if (g.mist > 0.01) for (let i = 0; i < 4; i++) {   // low mist at night
      const y = h * (0.25 + i * 0.2) + Math.sin(K * 0.15 + i * 1.7) * 18, x = mod(hash(i, 87) * w + K * 6, w + 600) - 300;
      const m = sky.createRadialGradient(x, y, 0, x, y, 260); m.addColorStop(0, 'rgba(120,150,230,' + g.mist + ')'); m.addColorStop(1, 'rgba(120,150,230,0)');
      sky.globalCompositeOperation = 'screen'; sky.globalAlpha = 1; sky.fillStyle = m; sky.save(); sky.translate(x, y); sky.scale(2.6, 0.5); sky.translate(-x, -y); sky.fillRect(x - 260, y - 260, 520, 520); sky.restore();
    }
    // pass 3: each city has its own sky. SUNSET STRIP: a low orange sun sinking as dusk deepens. FROST PEAK: a slow green aurora at night. NEON BAY: a magenta haze on the horizon.
    if (g.sun > 0.01) { const x = w * 0.78, y = h * (0.7 + 0.5 * g.n), r = Math.min(w, h) * 0.34, c = sky.createRadialGradient(x, y, 0, x, y, r); c.addColorStop(0, 'rgba(255,200,110,' + g.sun + ')'); c.addColorStop(0.3, 'rgba(255,120,50,' + g.sun * 0.55 + ')'); c.addColorStop(1, 'rgba(255,80,40,0)'); sky.globalCompositeOperation = 'screen'; sky.globalAlpha = 1; sky.fillStyle = c; sky.fillRect(0, 0, w, h); }
    if (g.aurora > 0.01) for (let b = 0; b < 3; b++) {
      const col = ['80,255,170', '60,220,210', '120,200,255'][b], y0 = h * (0.12 + b * 0.09), A = g.aurora * (1 - b * 0.22), grad = sky.createLinearGradient(0, y0 - 70, 0, y0 + 90);
      grad.addColorStop(0, `rgba(${col},0)`); grad.addColorStop(0.5, `rgba(${col},${A})`); grad.addColorStop(1, `rgba(${col},0)`);
      sky.globalCompositeOperation = 'screen'; sky.globalAlpha = 1; sky.fillStyle = grad; sky.beginPath(); sky.moveTo(0, y0 - 70);
      for (let x = 0; x <= w; x += 40) sky.lineTo(x, y0 - 70 + Math.sin(x * 0.006 + K * 0.15 + b * 2) * 28);
      for (let x = w; x >= 0; x -= 40) sky.lineTo(x, y0 + 90 + Math.sin(x * 0.005 + K * 0.12 + b) * 22);
      sky.fill();
    }
    if (g.haze > 0.01) { const hz = sky.createLinearGradient(0, h * 0.55, 0, h); hz.addColorStop(0, 'rgba(255,79,216,0)'); hz.addColorStop(1, 'rgba(255,79,216,' + g.haze + ')'); sky.globalCompositeOperation = 'screen'; sky.globalAlpha = 1; sky.fillStyle = hz; sky.fillRect(0, 0, w, h); }
    lampsPaint(g.n, w, h);
    sky.globalCompositeOperation = 'lighter';   // fireflies: warm motes that wake with the dark
    for (let i = 0; i < g.motes; i++) {
      const x = mod(hash(i, 88) * w + Math.sin(K * 0.5 + i) * 26, w), y = mod(hash(i, 89) * h + Math.cos(K * 0.4 + i * 1.3) * 22, h), a = 0.35 + 0.35 * Math.sin(K * 1.7 + i * 5);
      sky.globalAlpha = calm ? 0.5 : Math.max(0.05, a); sky.fillStyle = '#ffd97a'; sky.fillRect(x, y, 3, 3); sky.globalAlpha *= 0.3; sky.fillRect(x - 1, y - 1, 5, 5);
    }
    sky.globalCompositeOperation = 'source-over'; sky.globalAlpha = 1;
  }

  // ---------- weather over the glass: rain, embers or snow ----------
  const wet = $('rain'), sky = wet.getContext('2d');
  const fit = () => { wet.width = stage.clientWidth; wet.height = stage.clientHeight; };
  addEventListener('resize', fit); fit();
  function weather(t) {
    const w = wet.width, h = wet.height;
    sky.clearRect(0, 0, w, h);
    if (inside()) return;
    skyPaint(t, w, h);
    if (city.sky === 'rain') {
      sky.strokeStyle = 'rgba(150,180,255,0.13)'; sky.lineWidth = 1; sky.beginPath();
      for (let i = 0; i < 260; i++) {
        const l = 10 + hash(i, 93) * 22, y = mod(hash(i, 92) * h + t * (420 + l * 10), h + l) - l, x = mod(hash(i, 91) * w - y * 0.28, w);
        sky.moveTo(x, y); sky.lineTo(x - l * 0.28, y + l);
      }
      return sky.stroke();
    }
    const snow = city.sky === 'snow';
    sky.fillStyle = snow ? 'rgba(235,245,255,0.6)' : 'rgba(255,150,70,0.55)';
    for (let i = 0; i < (snow ? 220 : 90); i++) {
      const sz = 1 + (hash(i, 94) * 2.5 | 0), sp = (snow ? 28 : -22) - hash(i, 95) * 30 * (snow ? -1 : 1);
      const y = mod(hash(i, 92) * h + t * sp, h), x = mod(hash(i, 91) * w + Math.sin(t * 0.7 + i) * 14, w);
      sky.fillRect(x, y, sz, sz);
    }
  }

  // ---------- loop ----------
  let last = performance.now(), hudAt = 0;
  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (busy) return;
    walk(dt); tick(dt);
    ({ W, H, SC, OX, OY } = base);
    const vw = stage.clientWidth, vh = stage.clientHeight, [px, py] = P(me.x, me.y, 18);
    const want = [Math.min(0, Math.max(vw - W * ZOOM, vw / 2 - px * ZOOM)), Math.min(0, Math.max(vh - H * ZOOM, vh / 2 - py * ZOOM))];
    cam = cam ? cam.map((c, i) => c + (want[i] - c) * Math.min(1, dt * 7)) : want;
    world.style.transform = `translate3d(${Math.round(cam[0])}px, ${Math.round(cam[1])}px, 0)`;
    const view = [-cam[0] / ZOOM, -cam[1] / ZOOM, (vw - cam[0]) / ZOOM, (vh - cam[1]) / ZOOM].map(Math.round);

    rgba.data.fill(0);
    over = { rgba: rgba.data, glow: new Uint8ClampedArray(0), depth: base.depth, z: 0 };
    draw(view);
    over = null;
    const r = [Math.max(0, Math.min(dirty[0], view[0]) - 40), Math.max(0, Math.min(dirty[1], view[1]) - 200), Math.min(W, Math.max(dirty[2], view[2]) + 40), Math.min(H, Math.max(dirty[3], view[3]) + 60)];
    paint.putImageData(rgba, 0, 0, r[0], r[1], r[2] - r[0], r[3] - r[1]);
    dirty = view;

    weather(now / 1000);
    const n = near();
    $('prompt').hidden = !n || !!sheet;
    if (n) $('prompt').innerHTML = '<kbd>E</kbd> ' + ({
      home: () => `YOUR HOME · ${homeTier()}`,
      room: () => n.f.id === 'tv' ? (tvOn ? 'TURN THE TV OFF' : 'WATCH TV') : n.f.label,
      store: () => n.s.name, market: () => 'MARKET · BUY AND SELL WITH PLAYERS',
      chest: () => n.ch.gold ? (has('lockpick') ? 'OPEN THE GOLD CHEST' : 'GOLD CHEST · NEEDS A LOCKPICK') : 'OPEN THE CHEST',
      plot: () => me.lots[n.p.key] ? `YOUR LOT ${n.p.n}` : `${n.p.label} LOT · ${sol(ask(n.p))}`,
      person: () => `${n.v.owner.name} · PROFILE`,
      council: () => 'THE COUNCIL · FIVE AIS',
      crew: () => `${crewInfo(n.i)[0]} · CREW BOARD`,
      quarter: () => `THE QUARTER · ${evLabel()} · ${hourWord()} · BANNERS AND PASSPORT`,
    })[n.kind]();
    if (sheet && !sheet.tab && !n) close();
    if (now > hudAt) { hud(); minimap(); if (sheet) render(); hudAt = now + 250; }
  }

  show(NEON); spawn(); showAddr(); postcardShow();
  chat('SYSTEM', 'the other runners are bots for now · no server yet', 'red');
  if (loaded) log(`welcome back, <b>${esc(me.tag)}</b> · LVL ${lvl()} · ${sol(me.wallet)} in your wallet`, 'gold');
  else {
    log('you have 5 coins and no home yet. walk with WASD or the arrows, hold shift to run.', 'dim');
    log('stores sell tools, outfits and gear. the MARKET (K) is free to sell on.', 'dim');
    log('buy a lot to make it home: bigger, and closer to the stores, costs more.', 'dim');
    log('open chests (E) for coins. buy land, build, decorate, collect rent: LAND (L).', 'dim');
  }
  if (me.migrated) log(`update: homes are bought now · your old land, home and vault came back as ${sol(me.migrated)}`, 'gold');
  if (!acct && !fresh) loaded ? log('no wallet yet · PROFILE (P) makes you a devnet one', 'dim') : open({ kind: 'signup', tab: true });
  $('loading').hidden = true;
  window.play = { residentDawn, skyCost: (n = 20) => { const h0 = hourSet, t0 = performance.now(); for (let i = 0; i < n; i++) { hourSet = [12, 18.5, 23][i % 3]; sky.clearRect(0, 0, wet.width, wet.height); skyPaint(i, wet.width, wet.height); } hourSet = h0; return (performance.now() - t0) / n; }, residentNight, sitting, skyGrade, lampsLit, lampOn, setHour: h => { hourSet = h; }, get grade() { return lastGrade; }, hourNow, sparkling, chipLabel, tendHint, tendHintReset: () => { tendHinted = false; }, cleanLot, BONUS_CAP, ready, TRADES, nameOf, rentOf, bonusOf, lotValue, tended, plotAt, postcardPass, postcardTime, pcTrailOn: () => clock < pcTrail, postcardOn: () => !!pc, postcardHide, postcardShow, pcReset: () => { pcSeen.clear(); }, me, KIT, SKINS, GEAR, TIERS, DECO, CITIES, STORES, people, market, rentOf, near, open, close, keys, travel, ping, pingHome, openChest, lvl, worth, save, homeOf,
    get acct() { return acct; }, get inside() { return inside(); }, get room() { return room; }, council: ROUNDS, get councilLeft() { return councilQ.length; }, hearLive, chat, aiName, greet, liveNow, spoke, get hello() { return hello; }, enterHome, leaveHome, roomAct, sellLot, ask,
    get city() { return city; }, eventNow, choreoNow, stampFxAt: () => stampFx.t0, quarterCaption, get walkTo() { return walkTo; }, get guide() { return guide; }, guideReset: () => { guide = null; guideForce = false; }, guideAgain, guideOn, guideSkip, guideStops, callIn, LANTERN_RAMP, nightShelf, cleanNights, FAREWELL, evLabel, applause, calmSet: v => { calm = v; }, finaleSkew: v => { skew = v === 0 ? baseSkew() : v; }, hereReset: () => { here = ''; lateSaid = ''; }, finaleF, curtainC, lampNow, hourKey, qreset: () => { nextCheer = 0; nextQ = 0; lastShow = null; }, showNow, markerPixel: () => { const [x, y] = P(...city.quarter, 0), k = MAPW / W; return [...mini.getImageData(Math.round(x * k), Math.round(y * k), 1, 1).data]; }, folioItems, folioTotals, folioSell, folioSale, folioSellAll, folioUndo, EVENTS, crewInfo, invite, inviteLink, cleanCrew, nextEvent, nightness, hourWord, claimCrew, quarterPath, qstat, get vaults() { return city.vaults; }, get sheet() { return sheet; }, get clock() { return clock; } };
  requestAnimationFrame(loop);
})();
