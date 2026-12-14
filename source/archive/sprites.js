// Original characters: chunky hooded operators, big angry lit eyes, filter mask and tech gear.
const TEAM = {
  red:  { deep: '#2c0b16', coat: '#5c1526', mid: '#8c2036', hi: '#c4364a', trim: '!#ff3b4f', eye: '!#ffc53a', glow: '#ff3b4f', ramp: ['#260813', '#4a0f20', '#771a30', '#a82a40', '#d9465a', '#ff7a7d'] },
  blue: { deep: '#0a1832', coat: '#153763', mid: '#21558f', hi: '#3c86c9', trim: '!#4da8ff', eye: '!#8ff4ff', glow: '#4da8ff', ramp: ['#081330', '#10294f', '#1a4578', '#2868a8', '#4593d6', '#8accff'] },
};
const GOLD = ['#5a3a08', '#9a6a12', '#d99a20', '#ffc83c', '#ffe27a', '#fff6c8'];
const STEEL = ['#14161f', '#272c3c', '#3b4256', '#566079', '#7c87a3', '#b8c2da'];

function grid(w, h, sc = 1, oy = 0) {
  const g = Array.from({ length: h }, () => Array(w).fill(null));
  const fill = (test, c) => {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const X = (x + 0.5) / sc, Y = (y + 0.5) / sc - oy;
      if (test(X, Y)) g[y][x] = typeof c === 'function' ? c(X, Y, x, y) : c;
    }
  };
  const px = (x, y, c) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < w && y < h) g[y][x] = c; };
  const rect = (x, y, a, b, c) => fill((X, Y) => X >= x && X < x + a && Y >= y && Y < y + b, c);
  const oval = (cx, cy, rx, ry, c) => fill((X, Y) => ((X - cx) / rx) ** 2 + ((Y - cy) / ry) ** 2 <= 1, c);
  const poly = (pts, c) => fill((X, Y) => {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [a, b] = pts[i], [c2, d] = pts[j];
      if ((b > Y) !== (d > Y) && X < (c2 - a) * (Y - b) / (d - b) + a) inside = !inside;
    }
    return inside;
  }, c);
  return { g, px, rect, oval, poly, w, h };
}

// pick a tone from a ramp, with a light dither so the shading reads as round
const tone = (ramp, t, x, y) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(t * ramp.length + (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) / 26)))];
const sphere = (ramp, cx, cy, rx, ry, bias = 0) => (X, Y, x, y) => {
  const nx = (X - cx) / rx, ny = (Y - cy) / ry, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
  return tone(ramp, Math.max(0, -0.5 * nx - 0.62 * ny + 0.6 * nz) * 0.78 + 0.1 + bias, x, y);
};
const slope = (ramp, base, kx, ky, cx = 22, cy = 30) => (X, Y, x, y) => tone(ramp, base - (X - cx) * kx - (Y - cy) * ky, x, y);

function outline(s, col = '#04050a') {
  const { g, w, h } = s, edge = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (g[y][x]) continue;
    if ((g[y - 1] && g[y - 1][x]) || (g[y + 1] && g[y + 1][x]) || g[y][x - 1] || g[y][x + 1]) edge.push([x, y]);
  }
  edge.forEach(([x, y]) => g[y][x] = col);
}

// pose: stand | sit | back;  gear: headset | goggles | antenna | phone | bag | tablet | crown
function operator(team, pose = 'stand', gear = [], sc = 1) {
  const T = TEAM[team], R = T.ramp, s = grid(Math.round(46 * sc), Math.round(60 * sc), sc, 4), { rect, oval, poly } = s;
  const has = k => gear.includes(k);
  if (has('antenna')) {
    rect(40.5, 2, 1.6, 34, '#4a5068'); oval(41.3, 2, 2.3, 2.3, T.trim);
    poly([[31, 30], [42, 30], [43, 44], [32, 45]], slope(STEEL, 0.5, 0.03, 0.02, 37, 37)); rect(34, 33, 6, 1.5, T.trim);
  }
  if (pose !== 'sit') {
    rect(13, 44, 7, 8, slope(STEEL, 0.3, 0.05, 0.01, 16, 48)); rect(26, 44, 7, 8, slope(STEEL, 0.2, 0.05, 0.01, 29, 48));
    oval(15.5, 52.5, 6, 3.6, sphere(STEEL, 15.5, 52.5, 6, 3.6)); oval(30.5, 52.5, 6, 3.6, sphere(STEEL, 30.5, 52.5, 6, 3.6));
    rect(11, 53, 9, 1.2, T.mid); rect(26, 53, 9, 1.2, T.mid);
  }
  // coat with a ragged hem
  poly([[13, 28], [33, 28], [38, 49], [32, 46], [28, 50], [23, 45], [18, 50], [13, 46], [8, 49]], slope(R, 0.5, 0.018, 0.012, 23, 36));
  poly([[22, 32], [24, 32], [24, 45], [22, 45]], R[0]);
  // sleeves and gloves
  oval(10, 35, 5.2, 8, sphere(R, 10, 35, 5.2, 8, 0.05)); oval(36, 35, 5.2, 8, sphere(R, 36, 35, 5.2, 8, -0.05));
  if (pose !== 'back') {
    oval(9.5, 42.5, 4.4, 4, sphere(STEEL, 9.5, 42.5, 4.4, 4, 0.05)); oval(36.5, 42.5, 4.4, 4, sphere(STEEL, 36.5, 42.5, 4.4, 4, -0.05));
    rect(6, 39, 7.5, 1.4, T.trim); rect(32.5, 39, 7.5, 1.4, T.trim);
    rect(13, 39, 20, 3, '#3a2a1c'); rect(20.5, 38.5, 5, 4, GOLD[3]); rect(22, 39.5, 2, 2, GOLD[1]);
    rect(14, 41, 4, 5, '#4a3826'); rect(28, 41, 4, 5, '#4a3826'); rect(14, 41, 4, 1, '#7a5e3c'); rect(28, 41, 4, 1, '#7a5e3c');
  }
  // shoulder mantle
  poly([[3, 34], [9, 26], [37, 26], [43, 34], [36, 33], [32, 37], [27, 32], [23, 37], [19, 32], [14, 37], [10, 33]], sphere(R, 23, 31, 22, 11, 0.02));
  // oversized hood with a flopped peak
  poly([[30, 4], [18, -1], [8, 1], [2, 11], [10, 7], [17, 8]], slope(R, 0.66, 0.008, 0.045, 14, 4));
  oval(23, 17, 18.5, 16.5, sphere(R, 23, 17, 18.5, 16.5, 0.04));
  if (pose === 'back') {
    rect(22.2, 1, 1.8, 30, T.trim);
    poly([[23, 34], [28, 40], [23, 46], [18, 40]], T.trim); poly([[23, 37], [26, 40], [23, 43], [20, 40]], R[0]);
  } else {
    // face opening with a notched brow
    const face = [[9.5, 20], [12, 12.5], [18, 10], [23, 13.5], [28, 10], [34, 12.5], [36.5, 20], [35, 27], [29, 32], [17, 32], [11, 27]];
    poly(face.map(([x, y]) => [23 + (x - 23) * 1.13, 21 + (y - 21) * 1.13]), slope(R, 0.82, 0.016, 0.018, 23, 20));
    poly(face, (X, Y) => Y > 24 ? '#0b0a14' : '#04040a');
    for (const m of [1, -1]) {
      const at = pts => pts.map(([x, y]) => [23 + m * (x - 23), y]);
      poly(at([[11.8, 15], [21.4, 19.6], [20.6, 23], [17.5, 24.6], [13.6, 22.8]]), T.eye);
      poly(at([[13.2, 18.4], [19.8, 21], [18.4, 23.2], [14.8, 22.2]]), shade(T.eye, 1.3));
      oval(23 - m * 5.8, 21.3, 1.8, 2.1, '#120c08');
      oval(23 - m * 6.4 - 0.2, 20.4, 0.7, 0.7, '!#ffffff');
    }
    // filter mask
    poly([[16, 25.5], [23, 24.5], [30, 25.5], [29, 31], [23, 34], [17, 31]], sphere(STEEL, 23, 28, 9, 7, 0.04));
    rect(20.5, 28, 5, 1, STEEL[0]); rect(20.5, 30, 5, 1, STEEL[0]);
    for (const cx of [15.5, 30.5]) { oval(cx, 28.5, 3.4, 3.4, sphere(STEEL, cx, 28.5, 3.4, 3.4, 0.08)); oval(cx, 28.5, 1.3, 1.3, T.trim); }
    rect(22.3, 3, 1.4, 8, T.trim);
  }
  if (has('goggles')) {
    rect(6, 6.5, 34, 2.6, STEEL[1]);
    for (const cx of [15.5, 30.5]) { oval(cx, 7.5, 5.4, 4.6, sphere(STEEL, cx, 7.5, 5.4, 4.6, 0.1)); oval(cx, 7.5, 3.4, 2.8, T.eye); oval(cx - 1.2, 6.6, 1, 0.8, '!#ffffff'); }
  }
  if (has('headset')) {
    s.rect(0, -4, 46, 18, (X, Y, x, y) => { const d = ((X - 23) / 20) ** 2 + ((Y - 17) / 18.5) ** 2; return d <= 1 && d > 0.8 ? STEEL[5] : s.g[y][x]; });
    for (const cx of [5.5, 40.5]) { oval(cx, 19, 4, 6.5, sphere(STEEL, cx, 19, 4, 6.5, 0.2)); oval(cx, 19, 1.2, 3.5, T.trim); }
    poly([[5, 23], [7.5, 23], [15, 30], [14, 31.5], [5, 25]], STEEL[5]); oval(15, 31, 2, 1.6, T.trim);
  }
  if (has('crown')) {
    poly([[13, 5], [12, -3], [18, 1], [23, -4], [28, 1], [34, -3], [33, 5]], slope(GOLD, 0.75, 0.014, 0.05, 23, 0));
    for (const x of [15, 23, 31]) oval(x, 2.6, 1.1, 1.1, T.trim);
  }
  if (has('phone')) { rect(38, 16, 5.5, 14, '#dfe4f2'); rect(39, 18, 3.5, 6, T.trim); oval(38.5, 30, 4.4, 4, sphere(STEEL, 38.5, 30, 4.4, 4, 0.1)); }
  if (has('tablet')) {
    rect(12, 34, 22, 13, STEEL[2]); rect(13.5, 35.5, 19, 10, T.trim); rect(16, 38, 12, 1.4, '!#ffffff'); rect(16, 41, 8, 1.4, '!#ffffff');
    oval(11.5, 42, 3.6, 3.6, sphere(STEEL, 11.5, 42, 3.6, 3.6)); oval(34.5, 42, 3.6, 3.6, sphere(STEEL, 34.5, 42, 3.6, 3.6));
  }
  if (has('bag')) {
    rect(33, 38, 7, 1.6, GOLD[2]); rect(33, 39, 1.6, 4, GOLD[2]); rect(38.4, 39, 1.6, 4, GOLD[2]);
    rect(29, 42, 16, 12, slope(GOLD, 0.62, 0.02, 0.035, 37, 48)); rect(29, 42, 16, 2.4, '!#ffd95a'); rect(35.5, 46, 3, 5, GOLD[1]);
  }
  // rim light along the right edge
  for (const row of s.g) for (let x = row.length - 1; x > row.length / 2; x--) if (row[x] && !row[x + 1] && row[x][0] !== '!') row[x] = R[5];
  outline(s);
  return s;
}

// small version for the city
function runner(team, gear = []) {
  const T = TEAM[team], R = T.ramp, s = grid(15, 19), { px, rect, oval, poly } = s;
  rect(4, 15, 3, 3, '#14151f'); rect(8, 15, 3, 3, '#14151f');
  poly([[4, 9], [11, 9], [13, 16], [2, 16]], R[2]);
  oval(7.5, 6, 6, 5.6, sphere(R, 7.5, 6, 6, 5.6, 0.1)); poly([[10, 1], [5, 0], [1, 4], [6, 3]], R[3]);
  oval(7.5, 7, 4.2, 3.6, '#05050c');
  for (const [x, y] of [[4, 5], [4, 6], [5, 6], [10, 5], [10, 6], [9, 6]]) px(x, y, T.eye);
  rect(5, 8, 5, 2, STEEL[3]); rect(3, 11, 9, 1, T.trim);
  if (gear.includes('bag')) { rect(9, 12, 6, 5, '!#ffd95a'); rect(10, 11, 4, 1, GOLD[2]); }
  if (gear.includes('phone')) { rect(12, 5, 2, 5, '!#ffffff'); }
  outline(s);
  return s;
}

function stamp(s, cx, footY, k = 1, flag = 2, rows = 1e9) {
  const x0 = Math.round(cx - s.w * k / 2), y0 = Math.round(footY - s.h * k);
  for (let y = 0; y < Math.min(rows, s.h * k); y++) for (let x = 0; x < s.w * k; x++) {
    const c = s.g[y / k | 0][x / k | 0];
    if (c) put(x0 + x, y0 + y, c, c[0] === '!' ? (flag === 3 ? 3 : 1) : flag);
  }
}
