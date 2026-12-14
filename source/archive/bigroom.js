// The war rooms: a big cutaway hacker den, one per team.
// drawRoom(team) bakes the poster. drawRoom(team, { live: true }) bakes only the set, so the
// page can draw the crew, the wall screens and the speech bubbles on top of it.
const L = 520, WH = 180;
const ROOM = { w: 1280, h: 756, sc: 2, ox: 640, oy: 206 };

const money = n => '$' + (n >= 1000 ? Math.round(n / 1000) + 'K' : Math.round(n));

// where each named operator can stand, in floor units
const SPOTS = {
  red: {
    VIPER: [345, 262], SPLINTER: [200, 270], GHOST: [262, 350], MULE: [345, 362],
    table: [345, 262], board: [372, 456], mixer: [430, 204], vault: [190, 386], tunnel: [430, 432], desk: [200, 112], door: [486, 372],
  },
  blue: {
    WARDEN: [345, 262], HOUND: [200, 270], DIAL: [262, 350], SPIDER: [196, 388],
    table: [262, 350], phone: [434, 134], console: [268, 454], honey: [190, 386], wall: [62, 262], desk: [200, 112], door: [486, 372],
  },
};
const CREW = {
  red: [['VIPER', 'PICKS THE MARK', ['crown']], ['SPLINTER', 'SPLITS THE LOOT', ['goggles']], ['GHOST', 'HIDES THE TRAIL', ['antenna']], ['MULE', 'CARRIES THE BAG', ['bag']]],
  blue: [['WARDEN', 'CALLS SHOTS', ['crown']], ['HOUND', 'FOLLOWS THE MONEY', ['goggles']], ['DIAL', 'CALLS THE ISSUER', ['headset', 'phone']], ['SPIDER', 'SETS THE HONEYPOT', ['antenna']]],
};

const agentAt = (team, x, y, z, pose, gear, k = 1) => obj(x - 8, y - 8, z, 16, 16, 58, () => {
  const [sx, sy] = P(x, y, z);
  for (let j = -6; j <= 6; j++) for (let i = -17; i <= 17; i++) if ((i / 17) ** 2 + (j / 6) ** 2 < 1) blend(sx + i, sy + j, '#000000', 0.5);
  stamp(operator(team, pose, gear), sx, sy + 3, k);
});

function rack(T, x, y, h, seed) {
  obj(x, y, 0, 18, 18, h, () => {
    const face = (u, v) => {
      if (u < 2 || u > 16 || v > h - 3) return '#1d2231';
      if ((v | 0) % 7 === 0) return '#05070c';
      const r = hash(u / 3 | 0, v / 7 | 0, seed);
      if ((v | 0) % 7 === 3 && (u | 0) % 3 === 0) return r > 0.45 ? (r > 0.8 ? '!#ffb84a' : T.trim) : '#2a3044';
      return '#111522';
    };
    box(x, y, 0, 18, 18, h, '#232a3c', face, (u, v) => { const c = face(u, v); return c[0] === '!' ? shade(c, 0.8) : shade(c, 0.6); });
  });
}

// desk with two monitors seen from behind; the operator sits on the far side
function station(team, x, y, gear, seed) {
  const T = TEAM[team];
  block(x - 12, y - 22, 0, 24, 6, 38, '#242a3a');
  agentAt(team, x, y - 6, 2, 'sit', gear);
  obj(x - 28, y + 4, 0, 56, 22, 17, () => {
    box(x - 26, y + 6, 0, 3, 18, 15, '#171b27'); box(x + 23, y + 6, 0, 3, 18, 15, '#171b27');
    box(x - 28, y + 4, 15, 56, 22, 3, '#3a4157', '#252b3c', '#1b2030');
    topFace(x - 14, y + 7, 18, 28, 7, (u, v) => (u % 3 < 2 && v % 2 < 1) ? shade(T.trim, 0.75) : '#10131d');
  });
  const screen = (mx, my, w, hh) => obj(mx, my, 18, w, 3, hh, () => {
    box(mx + w / 2 - 2, my, 18, 4, 3, 4, '#10131d');
    box(mx, my, 21, w, 3, hh - 3, '#2b3144', (u, v) => {
      const du = u - w / 2, dv = v - (hh - 3) / 2;
      if (Math.abs(du) + Math.abs(dv) < 4) return T.trim;
      return v > hh - 5 ? '#353c52' : '#151926';
    }, T.trim);
    topFace(mx, my - 1, 18 + hh, w, 1, T.trim);
  });
  screen(x - 27, y + 16, 17, 20);
  screen(x + 10, y + 16, 17, 20);
  obj(x + 2, y + 17, 18, 5, 5, 8, () => box(x + 2, y + 17, 18, 5, 5, 7, '#d8dde8', T.mid, T.coat));
  const [sx, sy] = P(x, y, 30);
  light(sx, sy + 4, 46, T.glow, 0.75);
}

function crate(x, y, z, c = '#4a3a28') {
  obj(x, y, z, 16, 16, 13, () => box(x, y, z, 16, 16, 13, c, (u, v) => (u < 2 || u > 14 || v < 2 || v > 11) ? shade(c, 0.9) : shade(c, 0.62), (u, v) => (u < 2 || u > 14) ? shade(c, 0.7) : shade(c, 0.45)));
}
function goldCase(x, y, z) {
  obj(x, y, z, 14, 9, 8, () => box(x, y, z, 14, 9, 8, (u, v) => v < 2 ? '!#ffe27a' : '#e8ad2e', (u, v) => (u > 5 && u < 9 && v > 3) ? '#fff0b0' : '#b9801a', '#7d540f'));
}
function cable(pts, col) {
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = P(...pts[i]), b = P(...pts[i + 1]);
    line(a[0], a[1], b[0], b[1], col); line(a[0], a[1] + 1, b[0], b[1] + 1, '#07080d');
  }
}
// dashed path painted on the floor, with an arrowhead
function route(pts, col) {
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1], n = Math.hypot(bx - ax, by - ay);
    for (let t = 0; t < n; t += 1) if (t % 16 < 9) {
      const [sx, sy] = P(ax + (bx - ax) * t / n, ay + (by - ay) * t / n, 0);
      put(sx, sy, col, 1); put(sx + 1, sy, col, 1);
    }
  }
  const [ax, ay] = pts[pts.length - 2], [bx, by] = pts[pts.length - 1], a = Math.atan2(by - ay, bx - ax);
  for (let r = 0; r < 14; r++) for (let w = -r * 0.6; w <= r * 0.6; w += 0.5) {
    const [sx, sy] = P(bx - Math.cos(a) * r - Math.sin(a) * w, by - Math.sin(a) * r + Math.cos(a) * w, 0);
    put(sx, sy, col, 1);
  }
}
// posts now, rails after the scene is flushed
function cage(x, y, dx, dy, h, col) {
  const pts = [[x, y], [x + dx / 2, y], [x + dx, y], [x + dx, y + dy / 2], [x + dx, y + dy], [x + dx / 2, y + dy], [x, y + dy], [x, y + dy / 2]];
  for (const [px, py] of pts) block(px - 1, py - 1, 0, 2, 2, h, '#59617c', '#444c66', '#2b3144');
  return () => {
    for (const z of [h, h * 0.55]) pts.forEach(([ax, ay], i) => {
      const [bx, by] = pts[(i + 1) % pts.length], a = P(ax, ay, z), b = P(bx, by, z);
      line(a[0], a[1], b[0], b[1], col, 1, n => n % 9 > 6);
    });
  };
}
function label(x, y, z, str, team) {
  const [sx, sy] = P(x, y, z), w = textBits(str, 8, 700).w + 16;
  panel(Math.round(sx - w / 2), Math.round(sy), w, 16, TEAM[team].glow);
  text(sx, sy + 3, str, '#ffd95a', { weight: 700, align: 'center' });
}
function bubble(x, y, z, str, team) {
  const [sx, sy] = P(x, y, z), w = textBits(str).w + 12, bx = Math.round(sx - w / 2), by = Math.round(sy - 20);
  panel(bx, by, w, 15, TEAM[team].glow);
  text(bx + 6, by + 2, str, '#ffffff');
  for (let i = 0; i < 4; i++) for (let j = -3 + i; j <= 3 - i; j++) put(sx + j, by + 15 + i, TEAM[team].glow, 3);
}

// ---------- wall screens: a 156 x 76 sheet, u left to right, v up ----------
const seg = (i, j, ax, ay, bx, by) => {
  const t = Math.max(0, Math.min(1, ((i - ax) * (bx - ax) + (j - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2 || 1)));
  return [Math.hypot(i - ax - t * (bx - ax), j - ay - t * (by - ay)), t];
};
const titled = (T, title, rest) => (i, j) => {
  if (ink(title, i, j, 8, 69, 1, 700)) return '!#ffffff';
  if (j >= 57 && j < 58 && i > 6 && i < 150) return T.trim;
  return rest(i, j);
};

const PLAY = ['1 CASE THE VAULT', '2 SPLIT THE BAG', '3 SWAP + VPN', '4 INTO THE MIXER', '5 CASH OUT'];
const schemeArt = (T, v) => titled(T, `THE PLAY  ${v.unit || 'JOB'} ${String(v.job).padStart(2, '0')}`, (i, j) => {
  const play = v.plan || PLAY;
  for (let n = 0; n < play.length; n++) {
    const t = 52 - n * 10, done = n < v.step, now = n === v.step;
    if (ink(play[n], i, j, 20, t)) return done ? '!#8a3a46' : now ? '!#ffd95a' : '!#ffd0d5';
    if (i >= 9 && i < 15 && j >= t - 7 && j < t - 1) return done ? T.trim : now ? '!#ffd95a' : '#5c1526';
    if (done && j >= t - 4 && j < t - 3 && i >= 19 && i < 22 + textBits(play[n]).w) return T.trim;
  }
  return null;
});

const MAP = [[18, 25, 'US'], [50, 44, 'VAULT'], [82, 26, 'SWAP'], [112, 44, 'MIXER'], [140, 28, 'CB']];
const mapArt = (T, v) => titled(T, `TARGET ${v.target}`, (i, j) => {
  const map = v.map || MAP;
  for (let n = 0; n < map.length; n++) {
    const [x, y, name] = map[n], d = Math.hypot(i - x, (j - y) * 1.1), here = n === v.node;
    if (d < (here ? 4 : 2.5)) return here ? '!#ffd95a' : '!#ff3b4f';
    if (d > 5.5 && d < 7) return here ? '!#ffd95a' : '!#ff3b4f';
    if (ink(name, i, j, x - textBits(name).w / 2, y - 7)) return '!#ffffff';
  }
  for (let n = 0; n + 1 < map.length; n++) {
    const [d, t] = seg(i, j, map[n][0], map[n][1], map[n + 1][0], map[n + 1][1]);
    if (d < 0.9 && ((t * 24) | 0) % 2 === 0) return n < v.node ? T.trim : shade(T.coat, 1.6);
  }
  if ((i | 0) % 17 === 0 || (j | 0) % 13 === 0) return shade(T.coat, 0.8);
  return null;
});

// blue's trail: every wallet they have linked, one column per hop
const traceArt = (T, v) => titled(T, 'FOLLOW THE MONEY', (i, j) => {
  const nodes = v.trail;
  if (!nodes.length) return ink('NOTHING YET. WATCHING.', i, j, 16, 34) ? T.trim : null;
  for (const n of nodes) {
    if (Math.abs(i - n.x) < 3 && Math.abs(j - n.y) < 3) return n.state === 'frozen' ? '!#8ff4ff' : n.state === 'mixer' ? '!#ffd95a' : '!#ff3b4f';
    if (n.state === 'frozen' && Math.max(Math.abs(i - n.x), Math.abs(j - n.y)) === 4) return '!#ffffff';
  }
  for (const n of nodes) if (n.from != null) {
    const a = nodes[n.from];
    if (a && seg(i, j, a.x, a.y, n.x, n.y)[0] < 0.7) return T.trim;
  }
  return null;
});

const callArt = (T, v) => titled(T, `${v.desk} HOTLINE`, (i, j) => {
  if (ink(v.holdState, i, j, 10, 51)) return v.holdState === 'FROZEN' ? '!#8ff4ff' : T.trim;
  if (ink(v.hold, i, j, 10, 40, 2, 700)) return '!#ffffff';
  if (v.holdState !== 'LINE OPEN' && i > 82 && i < 148 && j > 24 && j < 48) {
    const h = 3 + 10 * hash(i / 3 | 0, 2) * Math.abs(Math.sin(i / 9 + v.beat));
    if ((i | 0) % 3 < 2 && Math.abs(j - 36) < h) return T.trim;
  }
  if (ink(`${v.meter || 'EVIDENCE'} ${v.evidence}%`, i, j, 10, 20)) return '!#d6ecff';
  if (j >= 4 && j < 10 && i >= 10 && i < 146) return (i | 0) % 5 === 4 ? null : i < 10 + 1.36 * v.evidence ? T.trim : shade(T.coat, 1.2);
  if (i >= 10 + 1.36 * v.threshold && i < 12 + 1.36 * v.threshold && j >= 2 && j < 13) return '!#ffd95a';
  return null;
});

const statArt = (T, title, big, note) => titled(T, title, (i, j) => {
  if (ink(big, i, j, 78 - textBits(big, 8, 700).w, 47, 2, 700)) return '!#ffffff';
  if (ink(note, i, j, 78 - textBits(note).w / 2, 18)) return T.trim;
  return null;
});

// each team's six screens: [wall, x, y, scale, art]. x runs left to right as you look at it.
function screens(team, v) {
  const T = TEAM[team], red = team === 'red';
  // the four small screens: a world may bring its own [title, big, note]
  const stats = v.stats?.[team] || (red ? [
    ['IN THE BAG', money(v.loot), `SPLIT X${v.split}`], ['HEAT LEVEL', v.heat, v.heatNote],
    ['NEXT HIT', v.next, v.nextNote], ['THE MIXER', v.mixed, 'WALLETS IN'],
  ] : [
    ['EVIDENCE', `${v.evidence}%`, `FREEZE AT ${v.threshold}%`], ['BAIT WALLET', 'LIVE', `HONEYPOT ${v.honey}`],
    ['RECOVERED', money(v.recovered), 'ALL NIGHT'], ['LOSSES', money(v.losses), v.lossNote],
  ]);
  const [a, b, c, d] = stats.map(s => statArt(T, ...s));
  return [
    ['left', 188, 18, 2, red ? schemeArt(T, v) : traceArt(T, v)],
    ['left', 20, 92, 1, a],
    ['left', 20, 12, 1, b],
    ['right', 20, 18, 2, red ? mapArt(T, v) : callArt(T, v)],
    ['right', 344, 92, 1, c],
    ['right', 344, 12, 1, d],
  ];
}
const screenPixel = (team, u, v, x, y, k, art) => {
  const T = TEAM[team], w = 156 * k, h = 76 * k;
  if (u < x || v < y || u >= x + w || v >= y + h) return null;
  const i = u - x, j = v - y;
  if (i < 2 || j < 2 || i >= w - 2 || j >= h - 2) return '#3d465f';
  if (i < 3 || j < 3 || i >= w - 3 || j >= h - 3) return T.trim;
  return art(i / k, j / k) || ((j | 0) % 3 === 0 ? shade(T.deep, 0.75) : T.deep);
};
// live layer: repaint the screens on their walls
function paintScreens(team, view) {
  for (const [wall, x, y, k, art] of screens(team, view)) {
    const w = 156 * k, h = 76 * k;
    if (wall === 'left') side(0, L - x - w, y, w, h, (u, v) => screenPixel(team, w - u, v, 0, 0, k, art), true);
    else side(x, 0, y, w, h, (u, v) => screenPixel(team, u, v, 0, 0, k, art), false);
  }
}

const SAMPLE_VIEW = {
  job: 7, step: 2, loot: 412000, split: 6, heat: 'RISING', heatNote: 'BLUE IS AWAKE', target: 'THE VAULT', node: 2, next: 'BANK 2', nextNote: '3 AM', mixed: '6/6',
  evidence: 64, threshold: 70, honey: 'ARMED', desk: 'ISSUER', holdState: 'ON HOLD', hold: '00:41', beat: 0, recovered: 0, losses: 412000, lossNote: 'STILL MOVING',
  trail: [[18, 30, null], [46, 46, 0], [46, 30, 0], [46, 14, 0], [78, 48, 1], [78, 20, 3], [112, 34, 4], [142, 34, 6]].map(([x, y, from], n) => ({ x, y, from, state: n === 6 ? 'mixer' : 'seen' })),
};

function walls(team, live) {
  // a live room leaves its screens dark: the page paints them
  const T = TEAM[team], list = screens(team, SAMPLE_VIEW).map(s => live ? [...s.slice(0, 4), () => null] : s);
  const base = (u, v, seed) => {
    if (v > WH - 5) return '#4a526c';
    if (v > WH - 8) return (u | 0) % 30 < 18 ? T.trim : '#252b3d';
    if (v < 8) return v > 6 ? '#3a4157' : '#181c28';
    if ((u | 0) % 44 < 2) return '#141824';
    if ((v | 0) % 34 < 1) return '#1a1f2e';
    if ((u | 0) % 44 === 6 && (v | 0) % 34 === 6) return '#4a526c';
    return hash(u / 44 | 0, v / 34 | 0, seed) > 0.5 ? '#2c3348' : '#262c3f';
  };
  const art = (wall, s, v) => {
    for (const [w, x, y, k, body] of list) if (w === wall) { const c = screenPixel(team, s, v, x, y, k, body); if (c) return c; }
    return null;
  };
  // left wall (plane x = 0) flips u so its art reads left to right
  box(-10, 0, 0, 10, L, WH, '#59617c', '#59617c', (u, v) => art('left', L - u, v) || base(L - u, v, 1));
  box(0, -10, 0, L, 10, WH, '#59617c', (u, v) => art('right', u, v) || base(u, v, 2), '#2a3044');
  box(-10, -10, 0, 10, 10, WH, '#59617c', '#2a3044', '#2a3044');
}

function floor(team) {
  const T = TEAM[team];
  box(-10, -10, -14, L + 10, L + 10, 14, '#10131c',
    (u, v) => v > 11 ? '#59617c' : (u | 0) % 24 < 14 && v > 4 && v < 7 ? T.trim : '#171b27',
    (u, v) => v > 11 ? '#444c66' : (u | 0) % 24 < 14 && v > 4 && v < 7 ? shade(T.trim, 0.7) : '#11141e');
  topFace(0, 0, 0, L, L, (x, y) => {
    const d = Math.hypot(x - 270, y - 270);
    if (d > 92 && d < 96) return shade(T.trim, 0.8);
    if (d > 102 && d < 104) return T.coat;
    if (x > 392 && x < 468 && y > 404 && y < 480) {
      if (x < 396 || x > 464 || y < 408 || y > 476) return (x + y) % 16 < 8 ? '#c8901f' : '#151926';
      return (x + y) % 10 < 3 ? shade(T.coat, 0.9) : '#05060c';
    }
    if (x % 40 < 1 || y % 40 < 1) return '#161a26';
    if (x % 40 < 2 || y % 40 < 2) return '#3a4158';
    const t = hash(x / 40 | 0, y / 40 | 0, 7);
    if (t > 0.9 && (x + y) % 6 < 3) return '#141824';
    return t > 0.5 ? '#2b3144' : '#272d3f';
  });
}

function planningTable(T) {
  obj(220, 220, 0, 100, 100, 20, () => {
    box(240, 240, 0, 60, 60, 14, '#232a3c');
    box(220, 220, 14, 100, 100, 6, (u, v) => {
      if (u < 4 || v < 4 || u > 96 || v > 96) return '#4a526c';
      if (u % 12 < 1 || v % 12 < 1) return shade(T.trim, 0.7);
      return hash(u / 12 | 0, v / 12 | 0, 11) > 0.6 ? T.mid : '#0a0d16';
    }, (u, v) => v > 2 && v < 4 ? T.trim : '#2b3144', (u, v) => v > 2 && v < 4 ? shade(T.trim, 0.7) : '#1c2130');
    for (let n = 0; n < 22; n++) {
      const x = 230 + hash(n, 4) * 78, y = 230 + hash(n, 6) * 78, h = 8 + hash(n, 8) * 30;
      const [sx, sy] = P(x, y, 22);
      for (let j = 0; j < h; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) === 2 || j % 4 === 0 || j > h - 2) put(sx + i, sy - j, shade(T.trim, 0.5 + 0.5 * j / h), 1);
    }
  });
  const [sx, sy] = P(270, 270, 30); light(sx, sy, 180, T.glow, 0.7, 0.7);
}

// the mixer, seen from inside the thieves' den: a slow tornado of coins
function tornado(T, x, y) {
  obj(x - 40, y - 40, 0, 80, 80, 130, () => {
    box(x - 26, y - 26, 0, 52, 52, 6, '#343b52');
    for (let k = 0; k < 28; k++) {
      const t = k / 27, r = 5 + t * t * 34, z = 8 + t * 112;
      for (let a = 0; a < 6.28; a += 0.08) {
        if (hash(k, a * 20 | 0, 3) > 0.62) continue;
        const [sx, sy] = P(x + Math.cos(a) * r, y + Math.sin(a) * r, z);
        put(sx, sy, Math.sin(a + 0.8) > 0 ? '!#9d98c8' : '#4a4866', Math.sin(a + 0.8) > 0 ? 1 : 0);
      }
    }
  });
  const [sx, sy] = P(x, y, 60); light(sx, sy, 110, '#b8a8ff', 0.8);
}

function coins(cx, cy, rx, ry, n, seed) {
  for (let i = 0; i < n; i++) {
    const [sx, sy] = P(cx + (hash(i, seed) - 0.5) * rx, cy + (hash(i, seed + 1) - 0.5) * ry, 0);
    put(sx, sy, hash(i, seed + 2) > 0.5 ? '!#ffd95a' : '#c8901f'); put(sx + 1, sy, '#c8901f');
  }
}

function redProps(T) {
  tornado(T, 430, 130);
  const rails = cage(30, 330, 140, 130, 46, T.trim);
  for (let z = 0; z < 4; z++) for (let i = 0; i < 4 - z; i++) for (let j = 0; j < 4 - z; j++) goldCase(56 + z * 8 + i * 17, 356 + z * 6 + j * 13, z * 8);
  coins(110, 420, 90, 50, 120, 12);
  { const [sx, sy] = P(90, 380, 20); light(sx, sy, 110, '#ffc04a', 0.75); }
  obj(250, 448, 0, 90, 4, 72, () => {
    box(256, 449, 0, 2, 2, 24, '#3a4157'); box(332, 449, 0, 2, 2, 24, '#3a4157');
    box(250, 448, 22, 90, 4, 50, '#c8cede', (u, v) => {
      if (u < 2 || v < 2 || u > 88 || v > 48) return '#8a92a8';
      if (ink('NEXT HIT', u, v, 8, 44, 1, 700)) return '#b01830';
      if (ink('BANK 2', u, v, 8, 32)) return '#1a2030';
      if (ink('3 AM. NO NOISE', u, v, 8, 20)) return '#1a2030';
      if (Math.abs(Math.hypot(u - 62, (v - 36) * 2.2) - 18) < 1) return '#b01830';
      return '#e4e8f2';
    }, '#8a92a8');
  });
  return rails;
}

function blueProps(T, trap) {
  // the hotline booth
  block(398, 98, 0, 76, 76, 6, '#343b52', T.coat, T.deep);
  for (const [px, py] of [[398, 98], [471, 98], [398, 171], [471, 171]]) block(px, py, 6, 3, 3, 78, '#59617c', '#444c66', '#2b3144');
  obj(454, 140, 6, 14, 24, 24, () => {
    box(454, 140, 6, 14, 24, 20, '#2b3144');
    box(456, 146, 26, 10, 14, 5, '!#ff4a4a', '#c01828', '#8a0f1c');
    box(455, 148, 31, 12, 3, 3, '#e83244');
  });
  { const [sx, sy] = P(436, 136, 40); light(sx, sy, 90, '#ff5050', 0.55); }
  const rails = trap ? cage(30, 330, 140, 130, 30, '!#ffd95a') : () => {};
  if (trap) obj(70, 370, 0, 60, 60, 58, () => {
    box(76, 376, 0, 48, 48, 30, '#6a4a20', (u, v) => v > 23 ? '#ffc94a' : ink('BAIT', u, v, 11, 18, 1, 700) ? '!#ffffff' : '#8a5f26', '#523818');
    topFace(80, 380, 30, 40, 40, (u, v) => hash(u / 2 | 0, v / 2 | 0, 15) > 0.45 ? '!#ffd95a' : '#a87416');
  });
  if (trap) {
    coins(100, 405, 120, 90, 90, 22);
    const [sx, sy] = P(100, 400, 30); light(sx, sy, 120, '#ffc04a', 0.75);
  }
  obj(270, 438, 0, 40, 40, 34, () => {
    box(270, 438, 0, 40, 40, 24, '#2b3144', (u, v) => ink('FREEZE', u, v, 2, 17, 1, 700) ? '!#8ff4ff' : '#232a3c', '#1b2030');
    box(280, 448, 24, 20, 20, 8, '!#8ff4ff', '#3c86c9', '#21558f');
  });
  { const [sx, sy] = P(290, 458, 34); light(sx, sy, 80, '#8ff4ff', 0.6); }
  return rails;
}

function furnish(team, live, trap) {
  const red = team === 'red', T = TEAM[team];
  floor(team);
  walls(team, live);
  cable([[14, 40, 0], [60, 120, 0], [120, 120, 0], [220, 240, 0]], shade(T.coat, 1.2));
  cable([[40, 14, 0], [120, 40, 0], [280, 120, 0], [270, 220, 0]], '#0b0d14');
  cable([[18, 300, 0], [90, 290, 0], [150, 320, 0], [240, 300, 0]], '#0b0d14');
  cable([[400, 30, 0], [360, 120, 0], [380, 250, 0], [320, 260, 0]], shade(T.coat, 1.2));
  if (red) { route([[190, 390], [360, 360], [430, 190]], T.trim); route([[450, 190], [480, 330], [434, 402]], '!#ffd95a'); }
  else { route([[180, 390], [370, 350], [434, 178]], T.trim); }

  for (let n = 0; n < 5; n++) { rack(T, 4, 392 + n * 24, 24 + (n % 3) * 6, n + 1); rack(T, 392 + n * 24, 4, 36 - (n % 3) * 6, n + 9); }
  [[80, 60], [160, 60], [240, 60], [320, 60], [80, 160], [160, 160], [240, 160]].forEach(([x, y], n) =>
    station(team, x, y, n % 3 === 0 ? ['headset'] : n % 3 === 1 ? ['goggles'] : [], n));
  planningTable(T);
  const rails = red ? redProps(T) : blueProps(T, trap);

  // staff who stay put
  if (red) { agentAt(team, 388, 186, 0, 'stand', ['tablet']); agentAt(team, 455, 310, 0, 'stand', ['bag']); }
  else { agentAt(team, 430, 432, 0, 'stand', ['goggles']); agentAt(team, 325, 196, 0, 'stand', ['headset']); }
  if (!live) for (const [name, , gear] of CREW[team]) {
    const dial = name === 'DIAL', [x, y] = dial ? SPOTS.blue.phone : SPOTS[team][name];
    agentAt(team, x, y, dial ? 6 : 0, 'stand', gear);
  }

  crate(14, 268, 0); crate(14, 284, 0, '#343c54'); crate(16, 274, 13, '#3c3040');
  crate(488, 230, 0); crate(488, 248, 0, '#343c54'); crate(486, 238, 13, '#3c3040');
  for (const [x, y] of [[190, 222], [330, 340], [120, 250], [360, 90]]) obj(x, y, 0, 5, 5, 9, () => box(x, y, 0, 5, 5, 9, '#d8dde8', (u, v) => v > 2 && v < 6 ? T.mid : '#aab0c4', '#6a7088'));
  flush();
  rails();

  if (red) { label(430, 130, 176, 'THE MIXER', team); label(100, 395, 82, 'THE VAULT', team); label(430, 442, 30, 'TUNNEL 2', team); }
  else { label(436, 136, 110, 'HOTLINE', team); if (trap) label(100, 395, 90, 'HONEYPOT', team); }
}

function hud(team) {
  const T = TEAM[team], red = team === 'red', name = red ? '#ff6b7a' : '#7cc0ff';
  panel(14, 14, 236, 62, T.glow);
  text(26, 22, red ? 'RED TEAM' : 'BLUE TEAM', name, { size: 16, weight: 700, k: 1 });
  text(26, 52, red ? 'THE THIEVES  WAR ROOM' : 'THE DEFENDERS  WAR ROOM', '#c9cfe0');
  panel(W - 250, 14, 236, 62, T.glow);
  text(W - 238, 22, red ? 'IN THE BAG' : 'EVIDENCE', '#c9cfe0');
  text(W - 238, 40, red ? '$412,000' : '64%', '#ffffff', { k: 2 });
  text(W - 26, 22, red ? 'HEAT' : 'FREEZE AT', '#c9cfe0', { align: 'right' });
  text(W - 26, 40, red ? 'RISING' : '70%', red ? '#ff6b7a' : '#ffd95a', { k: 2, align: 'right' });
  CREW[team].forEach(([who, job, gear], n) => {
    const x = n < 2 ? 12 : W - 190, y = H - 140 + (n % 2) * 66;
    panel(x, y, 178, 60, T.glow);
    const face = operator(team, 'stand', gear, 1.2);
    stamp(face, x + 30, y + 2 + face.h, 1, 3, 57);
    text(x + 62, y + 16, who, name, { weight: 700 });
    text(x + 62, y + 34, job, '#d4d9e8');
  });
}

function drawRoom(team, { live = false, trap = true, target } = {}) {
  const red = team === 'red', T = TEAM[team];
  init(ROOM.w, ROOM.h, ROOM.sc); OX = ROOM.ox; OY = ROOM.oy; lights.length = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) put(x, y, '#05060b');
  for (let i = 0; i < 800; i++) put(hash(i, 1) * W, hash(i, 2) * H, hash(i, 3) > 0.9 ? '!#6a7090' : '#1a1e2c');
  furnish(team, live, trap);

  for (const [x, y] of [[130, 2], [380, 2], [2, 130], [2, 380]]) { const [sx, sy] = P(x, y, 90); light(sx, sy, 230, T.glow, 0.55); }
  light(OX, OY + 260, 620, red ? '#ff8a70' : '#7ab0ff', 0.5, 0.65);
  { const [sx, sy] = P(380, 380, 40); light(sx, sy, 230, '#ffd2a0', 0.35, 0.7); }
  { const [sx, sy] = P(200, 120, 40); light(sx, sy, 220, T.glow, 0.3, 0.7); }

  if (!live) {
    const say = (name, str) => { const dial = name === 'DIAL', [x, y] = dial ? SPOTS.blue.phone : SPOTS[team][name]; bubble(x, y, dial ? 64 : 58, str, team); };
    if (red) { say('VIPER', 'WE MOVE AT 02:00'); say('SPLINTER', 'SIX WALLETS. GO.'); say('MULE', 'BAG IS HOT'); say('GHOST', 'IS IT CLEAN?'); }
    else { say('DIAL', 'PICK UP, PICK UP...'); say('SPIDER', 'TRAP IS BAITED'); say('HOUND', 'GOT A FRESH HOP'); say('WARDEN', 'NOBODY LOSES HIM'); }
    hud(team);
  }
  present(red ? [0.62, 0.5, 0.56] : [0.48, 0.55, 0.7], null, target);
}
