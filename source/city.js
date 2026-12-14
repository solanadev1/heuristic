// The dark city: red turf on the left, blue on the right, schemes drawn as light over the streets.
const PITCH = 96, ROAD = 24;
const mod = (a, b) => ((a % b) + b) % b;
const GOLDL = '!#ffd95a';
// a city's look: its two neon tints, wall colors, shop words, and a salt that reshuffles its blocks
let RED = '!#ff3b4f', BLUE = '!#4da8ff', SALT = 0;
let BASES = [['#2b2133', '#33202c', '#262238'], ['#1e2a40', '#222c46', '#1b2736']];
let WORDS = [['PAWN', 'ATM', 'BAR', 'CASH', 'LOANS'], ['24H', 'CAFE', 'HOTEL', 'NOODLE', 'DINER']];
const gx = (sx, sy) => { const u = sx - OX, s = 2 * (sy - OY); return [(s + u) / 2, (s - u) / 2]; };

const SPOT = {
  issuer: { c: [480, 170], r: 30, keep: [438, 522, 30, 205] },
  mixer: { c: [480, 312], r: 62, keep: [398, 562, 195, 362] },
  vault: { c: [480, 456], r: 38, keep: [425, 535, 388, 500] },
  red: { c: [190, 306], r: 75, keep: [30, 350, 180, 392] },
  blue: { c: [770, 306], r: 75, keep: [610, 930, 180, 392] },
  alley: { c: [384, 452], r: 28, keep: [338, 434, 406, 482] },  // on a block's pavement, off the road (round 8)
  honey: { c: [576, 452], r: 28, keep: [526, 626, 406, 482] },
};

function ground() {
  for (let sy = 0; sy < H; sy++) for (let sx = 0; sx < W; sx++) {
    const [x, y] = gx(sx + 0.5, sy + 0.5), mx = mod(x, PITCH), my = mod(y, PITCH), left = x - y < 0;
    const rx = mx < ROAD, ry = my < ROAD;
    let c;
    if (rx || ry) {
      c = '#10131f';
      if (rx && !ry && Math.abs(mx - ROAD / 2) < 0.9 && mod(y, 14) < 7) c = '#4a4a5a';
      if (ry && !rx && Math.abs(my - ROAD / 2) < 0.9 && mod(x, 14) < 7) c = '#4a4a5a';
      if ((rx && !ry && (mx < 2 || mx > ROAD - 2)) || (ry && !rx && (my < 2 || my > ROAD - 2))) c = '#2a3045';
      if (hash(x / 3 | 0, y / 9 | 0, 21) > 0.965) c = left ? '#4a1a2a' : '#1a2e52';
    } else {
      c = hash(x / 12 | 0, y / 12 | 0, 22) > 0.5 ? '#181c2a' : '#151926';
      if (mx < ROAD + 3 || my < ROAD + 3 || mx > PITCH - 3 || my > PITCH - 3) c = '#262c40';
    }
    for (const [k, s] of Object.entries(SPOT)) {
      const d = Math.hypot(sx - s.c[0], (sy - s.c[1]) * 2);
      if (k === 'mixer' && d < 100) c = d > 94 ? '#59617c' : (d % 14 < 2 ? '#3a4158' : '#12151f');
      else if (k === 'mixer' && d < 104) c = '#8a2a3a';
    }
    put(sx, sy, c);
  }
}

// windows on a face; flip for east faces so signs read the right way
function facade(seed, len, h, base, tint, sign, flip) {
  return (u0, v) => {
    const u = flip ? len - u0 : u0;
    if (sign && ink(sign.t, u, v, sign.u, sign.v, 1, 700)) return sign.c;
    if (sign && u > sign.u - 3 && u < sign.u + textBits(sign.t, 8, 700).w + 2 && v < sign.v + 1 && v > sign.v - 9) return '#05060c';
    if (v > h - 3) return shade(base, 1.45);
    if (v < 9) return (u % 14 < 8 && v > 2) ? (hash(u / 14 | 0, seed, 31) > 0.55 ? shade(tint, 0.45) : '#05070d') : base;
    if (mod(u, 9) >= 3 && mod(u, 9) < 7 && mod(v, 10) >= 3 && mod(v, 10) < 7 && u > 2 && u < len - 2 && v < h - 5) {
      const r = hash(u / 9 | 0, v / 10 | 0, seed);
      if (r > 0.86) return shade(tint, 0.62);
      if (r > 0.82) return '!#b9823e';
      return '#090c16';
    }
    return base;
  };
}

function building(x, y, w, d, h, seed) {
  const left = x + w / 2 - y - d / 2 < 0, tint = left ? RED : BLUE;
  const base = BASES[left ? 0 : 1][hash(seed, 1) * 3 | 0];
  const words = WORDS[left ? 0 : 1];
  const t = words[hash(seed, 2) * words.length | 0];
  const sign = hash(seed, 3) > 0.62 && h > 34 && w > textBits(t, 8, 700).w + 6 ? { t, u: (w - textBits(t, 8, 700).w) / 2, v: 22 + (hash(seed, 4) * (h - 30) | 0), c: hash(seed, 5) > 0.5 ? (left ? '!#ff7a8a' : '!#7cd0ff') : '!#ffd95a' } : null;
  obj(x, y, 0, w, d, h, () => {
    box(x, y, 0, w, d, h,
      (u, v) => u < 2 || v < 2 ? shade(base, 1.7) : u > w - 2 || v > d - 2 ? shade(tint, 0.42) : hash(u / 6 | 0, v / 6 | 0, seed) > 0.8 ? shade(base, 0.75) : shade(base, 0.95),
      facade(seed, w, h, base, tint, sign, false), facade(seed + 7, d, h, shade(base, 0.68), tint, null, true));
    if (hash(seed, 6) > 0.4) box(x + w * 0.2, y + d * 0.2, h, w * 0.28, d * 0.25, 5, '#3a4157');
    if (hash(seed, 7) > 0.66) { box(x + w * 0.65, y + d * 0.3, h, 2, 2, 16, '#59617c'); box(x + w * 0.65, y + d * 0.3, h + 16, 2, 2, 2, tint); }
    if (hash(seed, 8) > 0.82) box(x + w * 0.45, y + d * 0.6, h, 10, 10, 9, '#4a3428');
  });
}

// open: the share of blocks left empty; their lots come back so the caller can fill them
function blocks(open = 0) {
  let seed = 100 + SALT * 7919;
  const parks = [];
  // the first pass is the city as it has always looked; a bigger world gets more blocks after it
  const u = Math.max(OX, W - OX), lo = Math.floor((-2 * OY - u) / 2 / PITCH) - 1, hi = Math.ceil((2 * (H - OY) + u) / 2 / PITCH) + 1;
  const lot = (i, j) => {
    const bx = i * PITCH + ROAD + 4, by = j * PITCH + ROAD + 4, size = PITCH - ROAD - 8;
    if (hash(i, j, 61 + SALT) < open) return parks.push([bx, by, size]);
    const split = hash(i, j, 41 + SALT) > 0.4;
    const lots = split ? [[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b]) => [bx + a * 34, by + b * 34, 30, 30]) : [[bx, by, size, size]];
    for (const [x, y, w, d] of lots) {
      seed += 13;
      const x0 = OX + x - y - d, x1 = OX + x + w - y, ybot = OY + (x + w + y + d) / 2;
      if (x1 < 0 || x0 > W || ybot < 0) continue;
      let h = 18 + hash(seed, 9) ** 2 * 78;
      if ((x + y) / 2 > 460) h = 12 + hash(seed, 9) * 30;
      if (Math.abs(x - y - d) > 330 && (x + y) / 2 < 250) h *= 1.3;
      const cx = (x0 + x1) / 2, cy = OY + (x + w / 2 + y + d / 2) / 2;
      let skip = false;
      for (const s of Object.values(SPOT)) {
        const [kx0, kx1, ky0, ky1] = s.keep;
        if (Math.hypot(cx - s.c[0], (cy - s.c[1]) * 2) < s.r * 2 + (x1 - x0) / 2) { skip = true; break; }
        if (x0 < kx1 && x1 > kx0 && cy > s.c[1] && ybot > ky0) h = Math.min(h, OY + (x + y) / 2 - ky1);
        if (h < 6) skip = true;
      }
      if (!skip && OY + (x + y) / 2 - h < H) building(x, y, w, d, h | 0, seed);
    }
  };
  for (let i = -5; i < 14; i++) for (let j = -5; j < 14; j++) lot(i, j);
  for (let i = lo; i < hi; i++) for (let j = lo; j < hi; j++) if (i < -5 || i > 13 || j < -5 || j > 13) lot(i, j);
  return parks;
}

function hq(team) {
  const T = TEAM[team], red = team === 'red', s = SPOT[team];
  const [cx, cy] = gx(...s.c), x0 = cx - 75, y0 = cy - 75, L = 150, HH = 50;
  const art = (u, v) => {
    if (v > HH - 4) return '#59617c';
    if (v > HH - 7) return u % 22 < 14 ? T.trim : '#252b3d';
    if (u > 18 && u < 132 && v > 8 && v < 38) {
      if (u < 20 || u > 130 || v < 10 || v > 36) return T.trim;
      if (ink(red ? 'THE PLAY' : 'THE HUNT', u, v, 26, 34, 1, 700)) return '!#ffffff';
      const k = (u - 30) / 24 | 0, off = mod(u - 30, 24);
      if (u > 28 && u < 126 && v > 12 && v < 22 && off < 9) return k === 3 ? GOLDL : T.trim;
      if (u > 34 && u < 108 && Math.abs(v - 17) < 1 && mod(u, 4) < 2) return '!#ffffff';
      return T.deep;
    }
    return mod(u, 30) < 2 ? '#181c28' : '#313a52';
  };
  obj(x0, y0, 0, L, L, 6, () => {
    box(x0, y0, 0, L, L, 6,
      (u, v) => u > L - 3 || v > L - 3 ? T.trim : mod(u, 25) < 1 || mod(v, 25) < 1 ? '#1a1f2e' : hash(u / 25 | 0, v / 25 | 0, 51) > 0.5 ? '#343b52' : '#2d344a',
      (u, v) => v > 2 && v < 4 ? T.trim : '#3a4157', (u, v) => v > 2 && v < 4 ? shade(T.trim, 0.7) : '#262c3f');
  });
  obj(x0 - 6, y0, 0, 6, L, HH, () => box(x0 - 6, y0, 0, 6, L, HH, '#6a7390', '#59617c', (u, v) => art(L - u, v)));
  obj(x0, y0 - 6, 0, L, 6, HH, () => box(x0, y0 - 6, 0, L, 6, HH, '#6a7390', art, '#2a3044'));
  const desk = (dx, dy) => obj(x0 + dx, y0 + dy, 6, 30, 16, 26, () => {
    box(x0 + dx, y0 + dy, 6, 30, 16, 10, '#454d66', '#2b3144', '#1c2130');
    for (const m of [3, 17]) { box(x0 + dx + m, y0 + dy + 3, 16, 10, 3, 10, '#2b3144', '#151926', '#10131d'); box(x0 + dx + m, y0 + dy + 2, 26, 10, 1, 1, T.trim); }
  });
  desk(18, 14); desk(62, 14); desk(12, 62);
  obj(x0 + 68, y0 + 68, 6, 36, 36, 16, () => {
    box(x0 + 68, y0 + 68, 6, 36, 36, 9, (u, v) => u % 9 < 1 || v % 9 < 1 ? T.trim : '#0a0d16', '#2b3144', '#1c2130');
    for (let n = 0; n < 40; n++) { const a = n * 0.55, r = 3 + n * 0.3, [sx, sy] = P(x0 + 86 + Math.cos(a) * r, y0 + 86 + Math.sin(a) * r, 18 + n * 0.55); put(sx, sy, n % 5 ? T.trim : GOLDL, 1); }
  });
  const who = (dx, dy, gear, pose = 'stand') => obj(x0 + dx - 8, y0 + dy - 8, 6, 16, 16, 40, () => {
    const [sx, sy] = P(x0 + dx, y0 + dy, 6);
    for (let j = -4; j <= 4; j++) for (let i = -12; i <= 12; i++) if ((i / 12) ** 2 + (j / 4) ** 2 < 1) blend(sx + i, sy + j, '#000000', 0.5);
    stamp(operator(team, pose, gear, 0.72), sx, sy + 3);
  });
  who(54, 50, ['headset']); who(110, 36, ['goggles']); who(48, 108, ['antenna']); who(118, 74, ['crown']);
  who(76, 126, red ? ['bag'] : ['tablet']); if (!red) who(126, 122, ['headset', 'phone']);
  if (red) obj(x0 + 108, y0 + 112, 6, 30, 26, 14, () => {
    for (const [a, b, c] of [[0, 4, 0], [14, 0, 0], [10, 14, 0], [6, 6, 7]]) box(x0 + 108 + a, y0 + 112 + b, 6 + c, 13, 9, 7, (u, v) => v < 2 ? '!#ffe27a' : '#e8ad2e', '#b9801a', '#7d540f');
  });
  for (const [a, b] of [[30, 30], [110, 110]]) { const [sx, sy] = P(x0 + a, y0 + b, 30); light(sx, sy, 130, T.glow, 0.75, 0.75); }
}

function issuer() {
  const [x, y] = gx(...SPOT.issuer.c);
  obj(x - 30, y - 30, 0, 60, 60, 118, () => {
    const glass = (len, h, k) => (u, v) => v > h - 3 ? GOLDL : mod(u, 8) < 1 ? shade('#8a92a8', k) : mod(v, 9) < 2 ? shade('#59617c', k) : hash(u / 8 | 0, v / 9 | 0, 61) > 0.55 ? shade('!#e8d8a0', k * 0.8) : shade('#2a3450', k);
    box(x - 30, y - 30, 0, 60, 60, 16, '#8a92a8', glass(60, 16, 1), glass(60, 16, 0.65));
    box(x - 22, y - 22, 16, 44, 44, 66, '#9aa2b8', (u, v) => Math.hypot(u - 22, v - 48) < 11 ? (ink('$', u, v, 17, 56, 2, 700) ? '!#ffffff' : '#7d540f') : Math.hypot(u - 22, v - 48) < 13 ? GOLDL : glass(44, 66, 1)(u, v), glass(44, 66, 0.65));
    box(x - 13, y - 13, 82, 26, 26, 24, '#aab0c4', glass(26, 24, 1), glass(26, 24, 0.65));
    box(x - 2, y - 2, 106, 4, 4, 14, '#c8cede'); box(x - 3, y - 3, 120, 6, 6, 4, GOLDL);
  });
  const [sx, sy] = P(x, y, 70); light(sx, sy, 120, '#ffd98a', 0.8);
}

function mixer() {
  const [x, y] = gx(...SPOT.mixer.c);
  obj(x - 46, y - 46, 0, 92, 92, 100, () => {
    for (let n = 0; n < 2600; n++) {
      const t = hash(n, 71) ** 0.9, a = n * 2.399 + t * 15, r = 5 + t * t * 48 + 7 * t + hash(n, 72) * 7;
      const [sx, sy] = P(x + Math.cos(a) * r, y + Math.sin(a) * r, 3 + t * 92);
      const front = Math.sin(a + 0.8) > 0, pick = hash(n, 73);
      const c = pick > 0.93 ? GOLDL : pick > 0.87 ? RED : pick > 0.82 ? '!#ffffff' : front ? '!#8a86a8' : '#4a4866';
      put(sx, sy, c); put(sx + 1, sy, c); if (pick > 0.87) put(sx, sy + 1, c);
    }
    for (let k = 0; k < 7; k++) {
      const t = k / 7 + 0.05, r = 7 + t * t * 48 + 7 * t;
      for (let a = 0; a < 4.2; a += 0.025) { const q = a + k * 1.9, [sx, sy] = P(x + Math.cos(q) * r, y + Math.sin(q) * r, 3 + t * 92 + a * 1.5); put(sx, sy, a > 3 ? '!#e8e6ff' : '!#9d98c8'); }
    }
  });
  const [sx, sy] = P(x, y, 40); light(sx, sy, 120, '#b8a8ff', 0.85);
}

function vault() {
  const [x, y] = gx(...SPOT.vault.c);
  obj(x - 30, y - 30, 0, 60, 60, 52, () => {
    box(x - 34, y - 34, 0, 68, 68, 5, '#4a526c');
    const col = k => (u, v) => v > 22 ? shade('#c8cede', k) : mod(u, 12) < 4 ? shade('#aab0c4', k) : shade('#3a4157', k);
    box(x - 28, y - 28, 5, 56, 56, 26, '#8a92a8', (u, v) => {
      const d = Math.hypot(u - 28, v - 10);
      if (d < 11) return d > 9 ? GOLDL : Math.abs(u - 28) < 1 || Math.abs(v - 10) < 1 ? '#fff0b0' : '#05060a';
      return col(1)(u, v);
    }, col(0.65));
    for (let n = 0; n < 4; n++) { const m = 20 - n * 5; box(x - m, y - m, 31 + n * 5, m * 2, m * 2, 5, '!#e8ad2e', '#b9801a', '#7d540f'); }
  });
  { const [sx, sy] = P(x, y + 34, 16); light(sx, sy, 80, '#ff5050', 0.9); }
  const [sx, sy] = P(x, y, 50); light(sx, sy, 90, '#ffc04a', 0.7);
}

function stall(key, sign, col, tint) {
  const [x, y] = gx(...SPOT[key].c);
  obj(x - 24, y - 18, 0, 48, 36, 44, () => {
    box(x - 24, y - 18, 0, 48, 36, 22, '#343c54', (u, v) => u > 6 && u < 42 && v < 16 && v > 2 ? (mod(u, 12) < 1 ? '#10131d' : shade(col, 0.5)) : '#2b3144', '#1b2030');
    box(x - 28, y - 22, 22, 56, 46, 4, (u, v) => mod(u, 14) < 7 ? shade(tint, 0.8) : '#c8cede', (u, v) => mod(u, 14) < 7 ? shade(tint, 0.7) : '#aab0c4', '#59617c');
    const w = textBits(sign, 8, 700).w + 8;
    box(x - w / 2, y + 14, 26, w, 3, 15, '#3a4157', (u, v) => ink(sign, u, v, 4, 11, 1, 700) ? col : u < 1 || u > w - 1 || v < 1 || v > 14 ? col : '#05060c', '#1b2030');
  });
  const [sx, sy] = P(x, y + 20, 20); light(sx, sy, 70, col.slice(1), 0.85);
}

function street(people = true, { n: count = 420, k0 = -3, kn = 16, t0 = -300, tn = 1500, lamps = true } = {}) {
  for (let n = 0; n < count; n++) {
    const alongX = hash(n, 81) > 0.5, k = (hash(n, 82) * kn | 0) + k0, t = hash(n, 83) * tn + t0;
    const lane = k * PITCH + 4 + (hash(n, 84) > 0.5 ? 11 : 0);
    const x = alongX ? t : lane, y = alongX ? lane : t;
    const [sx, sy] = P(x, y, 0);
    if (sx < 0 || sx > W || sy < 0 || sy > H) continue;
    if (Object.values(SPOT).some(s => Math.hypot(sx - s.c[0], (sy - s.c[1]) * 2) < s.r * 2 + 10)) continue;
    const left = x - y < 0, team = left ? 'red' : 'blue';
    if (n % 7 === 0) {
      if (people) obj(x - 4, y - 4, 0, 8, 8, 19, () => stamp(runner(team, hash(n, 85) > 0.5 ? [left ? 'bag' : 'phone'] : []), sx, sy + 2));
    } else if (n % 3 === 0) {
      const w = alongX ? 16 : 9, d = alongX ? 9 : 16, paint = ['#59617c', '#6a2a3a', '#2a4a6a', '#3a3f52'][n % 4];
      obj(x, y, 0, w, d, 8, () => { box(x, y, 0, w, d, 5, paint); box(x + 2, y + 1, 5, w - 5, d - 3, 3, '#2a3044', '#8ab0d0', '#4a6a8a'); box(x + w - 1, y + d - 2, 2, 1, 2, 2, '!#fff0c0'); box(x + 1, y + d - 1, 2, 2, 1, 2, '!#ff4040'); });
      light(sx + 8, sy + 2, 18, '#fff0c0', 0.5, 0.6);
    } else if (lamps && n % 5 === 0) {
      obj(x, y, 0, 2, 2, 24, () => { box(x, y, 0, 2, 2, 22, '#4a526c'); box(x - 1, y - 1, 22, 4, 4, 2, left ? '!#ff8a8a' : '!#9ad4ff'); });
      light(sx, sy - 6, 40, left ? '#ff4a5a' : '#4a9aff', 0.6, 0.8);
    }
  }
}

// crews out on the job, placed by screen position
function crews() {
  for (const [sx, sy, team, gear] of [
    [392, 446, 'red', 'bag'], [412, 462, 'red', null], [272, 436, 'red', 'bag'], [250, 462, 'red', 'phone'], [352, 300, 'red', 'bag'],
    [368, 312, 'red', null], [150, 428, 'red', 'bag'], [566, 440, 'blue', 'phone'], [586, 456, 'blue', null], [690, 446, 'blue', 'tablet'],
    [606, 300, 'blue', 'phone'], [592, 314, 'blue', 'antenna'], [528, 84, 'blue', 'phone'],
  ]) {
    const [x, y] = gx(sx, sy);
    obj(x - 4, y - 4, 0, 8, 8, 19, () => stamp(runner(team, gear ? [gear] : []), sx, sy));
    light(sx, sy - 8, 24, TEAM[team].glow, 0.55, 0.8);
  }
}

// an arc of light from one place to another
function arc(a, b, lift, col, { dash = 0, thick = 2, head = true, bend = 0 } = {}) {
  const c = [(a[0] + b[0]) / 2 + bend, Math.min(a[1], b[1]) - lift];
  const at = t => [(1 - t) ** 2 * a[0] + 2 * t * (1 - t) * c[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * c[1] + t * t * b[1]];
  let run = 0, prev = at(0);
  for (let i = 1; i <= 500; i++) {
    const p = at(i / 500); run += Math.hypot(p[0] - prev[0], p[1] - prev[1]); prev = p;
    if (dash && mod(run, dash * 2) > dash) continue;
    put(p[0], p[1], col, 1); if (thick > 1) put(p[0], p[1] + 1, col, 1);
  }
  for (const t of [0.34, 0.68]) { const [px, py] = at(t); for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2) put(px + i, py + j, i || j ? col : '!#ffffff', 1); }
  if (head) {
    const p = at(0.97), q = at(1), ang = Math.atan2(q[1] - p[1], q[0] - p[0]);
    for (let r = 0; r < 8; r++) for (let w = -r * 0.6; w <= r * 0.6; w += 0.5) put(q[0] - Math.cos(ang) * r - Math.sin(ang) * w, q[1] - Math.sin(ang) * r + Math.cos(ang) * w, col, 1);
  }
}

function tag(x, y, n, str, team) {
  const T = TEAM[team], w = textBits(str).w + 24, bx = Math.round(x - w / 2);
  panel(bx, y, w, 17, T.glow);
  for (let j = 2; j < 15; j++) for (let i = 2; i < 15; i++) put(bx + i, y + j, T.glow, 3);
  text(bx + 9, y + 3, String(n), '#05070d', { weight: 700, align: 'center' });
  text(bx + 19, y + 3, str, '#ffffff');
}
function plate(x, y, str, col) {
  const w = textBits(str, 8, 700).w + 16;
  panel(Math.round(x - w / 2), y, w, 16, col);
  text(x, y + 3, str, '#ffffff', { weight: 700, align: 'center' });
}

function rain(g) {
  g.strokeStyle = 'rgba(150,180,255,0.11)'; g.lineWidth = SC * 0.7; g.beginPath();
  for (let i = 0; i < 700; i++) { const x = hash(i, 91) * W * SC, y = hash(i, 92) * H * SC, l = (8 + hash(i, 93) * 16) * SC; g.moveTo(x, y); g.lineTo(x - l * 0.28, y + l); }
  g.stroke();
}

function drawCity() {
  init(960, 540, 3); OX = 480; OY = -40;
  ground();
  blocks();
  street();
  crews();
  hq('red'); hq('blue');
  issuer(); mixer(); vault();
  stall('alley', 'SWAP', '!#ffd95a', '#c4364a');
  stall('honey', 'FREE VPN', '!#7cd0ff', '#3c86c9');
  flush();

  for (let i = -1; i < 9; i++) { light(70 + hash(i, 95) * 280, hash(i, 96) * H, 150, '#ff2a48', 0.3, 0.7); light(610 + hash(i, 97) * 300, hash(i, 98) * H, 150, '#2a78ff', 0.3, 0.7); }

  // red's scheme: vault, alley swap, split six ways, mixer, home
  arc([456, 428], [318, 414], 34, RED);
  for (let i = 0; i < 6; i++) arc([328, 414], [428 + i * 9, 278 + i * 11], 6 + i * 9, RED, { thick: 1, bend: -86 + i * 34, dash: i % 2 ? 4 : 0 });
  arc([430, 256], [238, 262], 52, RED, { dash: 7 });
  // blue's answer: trail it, call the issuer, bait it
  arc([712, 270], [524, 270], 46, BLUE, { dash: 5 });
  arc([748, 240], [500, 74], 46, BLUE);
  arc([466, 80], [214, 250], 30, GOLDL, { dash: 3, thick: 1 });
  arc([720, 370], [662, 418], 30, BLUE, { thick: 1 });
  arc([618, 424], [260, 362], 24, BLUE, { dash: 2, thick: 1 });

  plate(480, 14, 'THE ISSUER', '#ffd95a');
  plate(480, 360, 'THE MIXER', '#b8a8ff');
  plate(480, 505, 'THE VAULT', '#ffd95a');
  plate(190, 162, 'RED TEAM HQ', TEAM.red.glow);
  plate(770, 162, 'BLUE TEAM HQ', TEAM.blue.glow);

  tag(372, 488, 1, 'CRACK THE VAULT', 'red');
  tag(226, 458, 2, 'SWAP IN THE ALLEY', 'red');
  tag(362, 384, 3, 'SPLIT IT X6', 'red');
  tag(374, 205, 4, 'VANISH IN THE MIXER', 'red');
  tag(112, 398, 5, 'CASH OUT AT HOME', 'red');
  tag(592, 205, 1, 'TAIL THE MONEY', 'blue');
  tag(630, 98, 2, 'CALL THE ISSUER', 'blue');
  tag(720, 482, 3, 'BAIT: A FREE VPN', 'blue');
  tag(322, 98, 4, 'FREEZE IT', 'blue');

  panel(10, 10, 216, 50, '#e8e6ff');
  text(20, 15, 'HEURISTIC', '#ffffff', { size: 16, weight: 700 });
  text(20, 40, 'NIGHT 07   $412,000 ON THE RUN', '#c9cfe0');
  panel(W - 196, 10, 186, 50, '#e8e6ff');
  text(W - 186, 16, 'RED TEAM', '#ff6b7a', { weight: 700 });
  text(W - 20, 16, 'BLUE TEAM', '#7cc0ff', { weight: 700, align: 'right' });
  text(W - 186, 32, 'HEAT RISING', '#d4d9e8');
  text(W - 20, 32, 'EVIDENCE 64%', '#d4d9e8', { align: 'right' });
  for (let i = 0; i < 166; i++) for (let j = 0; j < 4; j++) if (i % 5 !== 4) put(W - 186 + i, 47 + j, i < 92 ? TEAM.red.glow : TEAM.blue.glow, 3);

  present([0.72, 0.72, 0.9], rain);
}
