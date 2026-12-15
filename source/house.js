// HEURISTIC · the house. Draws the keeper's house for the five in isometric, dark and lit by their own glow,
// and lets them walk, sit and talk. Their lines come from council.js; nothing here calls an AI live.
(function () {
  const HS = HOUSE, FIVE = HS.FIVE;
  const COL = { LUMEN: '#ffd36b', GRAIN: '#e89a6b', TIDE: '#6be7ff', LEDGER: '#9be38a', THREAD: '#c79bff' };
  const GEAR = { LUMEN: [], GRAIN: ['goggles'], TIDE: ['headset'], LEDGER: ['tablet'], THREAD: ['antenna'] };
  const ACC = '#ff3d5a', ACC2 = '#b34dff';

  // ---- memory: the newest house round gives each of them a desk, a note, a screen and things to murmur
  const ROUNDS = typeof COUNCIL !== 'undefined' ? COUNCIL : [];
  const HOUSES = ROUNDS.filter(r => r.house);
  const LAST = HOUSES[HOUSES.length - 1] || { n: ROUNDS.length + 1, lines: [] };
  const HOME = {};
  for (const w of FIVE) HOME[w] = { desk: [], note: '', screen: '', murmur: { any: ['still here'] } };
  for (const r of HOUSES) for (const w in (r.home || {})) if (HOME[w]) Object.assign(HOME[w], r.home[w]);
  // ALERT!!!: the newest house round can light one computer with a red "!" that the others come to look at
  const ALERT = LAST.alert && HS.FIVE.includes(LAST.alert.on) ? LAST.alert.on : null;

  // ---- pixel sprites: our own hooded operator, one colour per agent
  const hexCache = {};
  function rgb(h) {
    let c = hexCache[h];
    if (!c) { const s = h[0] === '!' ? h.slice(1) : h; c = hexCache[h] = [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)]; }
    return c;
  }
  const shade = (h, k) => { const c = rgb(h); return (h[0] === '!' ? '!' : '') + '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, '0')).join(''); };
  const mix = (a, b, t) => '#' + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
  const hash = (a, b = 0, c = 0) => { let n = (a * 374761393 + b * 668265263 + c * 1442695041) | 0; n = (n ^ (n >>> 13)) * 1274126177 | 0; return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const TEAM = {};
  for (const w of FIVE) {
    const b = COL[w], ramp = [0.12, 0.22, 0.36, 0.52, 0.72, 0.98].map(k => shade(b, k));
    TEAM[w] = { deep: ramp[0], coat: ramp[1], mid: ramp[2], hi: ramp[3], trim: '!' + b, eye: '!' + mix(b, '#ffffff', 0.55), glow: b, ramp };
  }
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
  // pose: stand | sit | back;  gear: headset | goggles | antenna | tablet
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
    poly([[13, 28], [33, 28], [38, 49], [32, 46], [28, 50], [23, 45], [18, 50], [13, 46], [8, 49]], slope(R, 0.5, 0.018, 0.012, 23, 36));
    poly([[22, 32], [24, 32], [24, 45], [22, 45]], R[0]);
    oval(10, 35, 5.2, 8, sphere(R, 10, 35, 5.2, 8, 0.05)); oval(36, 35, 5.2, 8, sphere(R, 36, 35, 5.2, 8, -0.05));
    if (pose !== 'back') {
      oval(9.5, 42.5, 4.4, 4, sphere(STEEL, 9.5, 42.5, 4.4, 4, 0.05)); oval(36.5, 42.5, 4.4, 4, sphere(STEEL, 36.5, 42.5, 4.4, 4, -0.05));
      rect(6, 39, 7.5, 1.4, T.trim); rect(32.5, 39, 7.5, 1.4, T.trim);
      rect(13, 39, 20, 3, '#2a2230'); rect(20.5, 38.5, 5, 4, T.trim); rect(22, 39.5, 2, 2, R[1]);
      rect(14, 41, 4, 5, '#3a3040'); rect(28, 41, 4, 5, '#3a3040'); rect(14, 41, 4, 1, '#5a4c62'); rect(28, 41, 4, 1, '#5a4c62');
    }
    poly([[3, 34], [9, 26], [37, 26], [43, 34], [36, 33], [32, 37], [27, 32], [23, 37], [19, 32], [14, 37], [10, 33]], sphere(R, 23, 31, 22, 11, 0.02));
    poly([[30, 4], [18, -1], [8, 1], [2, 11], [10, 7], [17, 8]], slope(R, 0.66, 0.008, 0.045, 14, 4));
    oval(23, 17, 18.5, 16.5, sphere(R, 23, 17, 18.5, 16.5, 0.04));
    if (pose === 'back') {
      rect(22.2, 1, 1.8, 30, T.trim);
      poly([[23, 34], [28, 40], [23, 46], [18, 40]], T.trim); poly([[23, 37], [26, 40], [23, 43], [20, 40]], R[0]);
    } else {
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
      if (pose !== 'back') { poly([[5, 23], [7.5, 23], [15, 30], [14, 31.5], [5, 25]], STEEL[5]); oval(15, 31, 2, 1.6, T.trim); }
    }
    if (has('tablet') && pose !== 'back') {
      rect(12, 34, 22, 13, STEEL[2]); rect(13.5, 35.5, 19, 10, T.trim); rect(16, 38, 12, 1.4, '!#ffffff'); rect(16, 41, 8, 1.4, '!#ffffff');
      oval(11.5, 42, 3.6, 3.6, sphere(STEEL, 11.5, 42, 3.6, 3.6)); oval(34.5, 42, 3.6, 3.6, sphere(STEEL, 34.5, 42, 3.6, 3.6));
    }
    for (const row of s.g) for (let x = row.length - 1; x > row.length / 2; x--) if (row[x] && !row[x + 1] && row[x][0] !== '!') row[x] = R[5];
    outline(s);
    return s;
  }
  function bake(s, flip) {
    const c = document.createElement('canvas'); c.width = s.w; c.height = s.h;
    const x = c.getContext('2d'), im = x.createImageData(s.w, s.h);
    for (let y = 0; y < s.h; y++) for (let i = 0; i < s.w; i++) {
      const col = s.g[y][flip ? s.w - 1 - i : i]; if (!col) continue;
      const [r, g2, b] = rgb(col), k = (y * s.w + i) * 4;
      im.data[k] = r; im.data[k + 1] = g2; im.data[k + 2] = b; im.data[k + 3] = 255;
    }
    x.putImageData(im, 0, 0); return c;
  }
  const SPR = {};
  for (const w of FIVE) {
    const st = operator(w, 'stand', GEAR[w]), bk = operator(w, 'back', GEAR[w]), si = operator(w, 'sit', GEAR[w]);
    SPR[w] = { front: bake(st), frontM: bake(st, true), back: bake(bk), backM: bake(bk, true), sit: bake(si), sitM: bake(si, true) };
  }

  // ---- view
  const cv = document.getElementById('view'), g = cv.getContext('2d');
  const TW = 64, TH = 32, TZ = 32;
  let s = 1, ox = 0, oy = 0, VW = 0, VH = 0, dpr = 1, zoom = 1, panX = 0, panY = 0, dirty = true;
  const P = (x, y, z = 0) => [ox + (x - y) * TW / 2 * s, oy + (x + y) * TH / 2 * s - z * TZ * s];
  const side = () => (innerWidth > 760 ? 300 : 0), below = () => (innerWidth > 760 ? 0 : innerHeight * 0.38);
  function fit() {
    dpr = Math.min(2, devicePixelRatio || 1); VW = innerWidth; VH = innerHeight;
    cv.width = Math.round(VW * dpr); cv.height = Math.round(VH * dpr);
    const aw = VW - side(), ah = VH - below();
    s = Math.min(aw / 1600, ah / 920) * zoom;
    ox = aw / 2 - 128 * s + panX; oy = (ah - 870 * s) / 2 + 102 * s + panY;
    dirty = true;
  }
  addEventListener('resize', fit);

  function quad(c, pts, col) { c.fillStyle = col; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); c.fill(); }
  const tri = b => [shade(b, 1.3), shade(b, 0.8), shade(b, 0.55)];
  function cube(c, x, y, z, w, d, h, col) {
    const a = P(x, y, z + h), b = P(x + w, y, z + h), cc = P(x + w, y + d, z + h), dd = P(x, y + d, z + h), e = P(x + w, y + d, z), f = P(x, y + d, z), gg = P(x + w, y, z);
    quad(c, [dd, cc, e, f], col[1]); quad(c, [b, cc, e, gg], col[2]); quad(c, [a, b, cc, dd], col[0]);
  }
  function glow(c, x, y, r, col, a) {
    const gr = c.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, col + Math.round(a * 255).toString(16).padStart(2, '0')); gr.addColorStop(1, col + '00');
    c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // ellipse lying flat on the floor (or any height) around a world point
  function pool(c, x, y, z, r, col, a) {
    const [px, py] = P(x, y, z); c.save(); c.translate(px, py); c.scale(1, 0.5);
    glow(c, 0, 0, r * TW * s * 0.75, col, a); c.restore();
  }

  // ---- the static layer: floor, rugs, light pools, the two tall walls and their glowing panels
  const ST = document.createElement('canvas'), sg = ST.getContext('2d');
  function onNorth(c, x0, z0, fn) { const [ex, ey] = P(x0, 0, z0); c.save(); c.setTransform(dpr * TW / 2 * s / 40, dpr * TH / 2 * s / 40, 0, dpr * TZ * s / 40, dpr * ex, dpr * ey); fn(c); c.restore(); }
  function onWest(c, y0, z0, fn) { const [ex, ey] = P(0, y0, z0); c.save(); c.setTransform(dpr * TW / 2 * s / 40, -dpr * TH / 2 * s / 40, 0, dpr * TZ * s / 40, dpr * ex, dpr * ey); fn(c); c.restore(); }
  const font = (px, bold) => `${bold ? 'bold ' : ''}${px}px ui-monospace, Consolas, monospace`;
  const cut = (t, n) => (t.length > n ? t.slice(0, n - 1) + '…' : t);
  function panel(c, w, h, accent, fn) {
    c.fillStyle = '#04050a'; c.fillRect(0, 0, w, h);
    const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, accent + '22'); gr.addColorStop(1, accent + '05');
    c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.shadowColor = accent; c.shadowBlur = 16 * s * dpr; c.strokeStyle = accent; c.lineWidth = 1.4; c.strokeRect(0, 0, w, h);
    c.shadowBlur = 7 * s * dpr; fn(c); c.shadowBlur = 0;
    c.fillStyle = '#ffffff06'; for (let y = 2; y < h; y += 3) c.fillRect(1, y, w - 2, 0.6);
  }
  function text(c, t, x, y, px, col, bold, align = 'left') { c.font = font(px, bold); c.fillStyle = col; c.shadowColor = col; c.textAlign = align; c.fillText(t, x, y); }

  function drawStatic() {
    ST.width = cv.width; ST.height = cv.height;
    const c = sg; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, VW, VH);
    // floor
    for (let y = 0; y < HS.H; y++) for (let x = 0; x < HS.W; x++) {
      const r = HS.ROOMS.find(q => q.id === HS.roomAt(x, y)); if (!r) continue;
      quad(c, [P(x, y), P(x + 1, y), P(x + 1, y + 1), P(x, y + 1)], (x + y) % 2 ? r.alt : r.floor);
    }
    c.strokeStyle = '#ffffff07'; c.lineWidth = 1;
    for (let y = 0; y < HS.H; y++) for (let x = 0; x < HS.W; x++) if (HS.roomAt(x, y)) { c.beginPath(); const a = P(x, y), b = P(x + 1, y), d = P(x, y + 1); c.moveTo(...d); c.lineTo(...a); c.lineTo(...b); c.stroke(); }
    for (const f of HS.F) if (f.flat && f.round) {
      const cx = f.x + f.w / 2, cy = f.y + f.d / 2, ring = (k, col, lw) => { c.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * Math.PI * 2; c.lineTo(...P(cx + Math.cos(a) * f.w / 2 * k, cy + Math.sin(a) * f.d / 2 * k)); } if (lw) { c.strokeStyle = col; c.lineWidth = lw; c.stroke(); } else { c.fillStyle = col; c.fill(); } };
      ring(1, f.color); ring(0.92, shade(f.color, 2.2), 1.4 * s); ring(0.62, shade(f.color, 1.6), 1 * s);
      c.save(); c.shadowColor = ACC; c.shadowBlur = 10 * s * dpr; ring(1, ACC + '66', 1.2 * s); c.restore();
    }
    for (const f of HS.F) if (f.flat && !f.round) {
      quad(c, [P(f.x, f.y), P(f.x + f.w, f.y), P(f.x + f.w, f.y + f.d), P(f.x, f.y + f.d)], f.color);
      c.strokeStyle = shade(f.color, 1.9); c.lineWidth = 1.2 * s;
      const i = 0.18, pts = [P(f.x + i, f.y + i), P(f.x + f.w - i, f.y + i), P(f.x + f.w - i, f.y + f.d - i), P(f.x + i, f.y + f.d - i)];
      c.beginPath(); c.moveTo(...pts[0]); pts.slice(1).forEach(p => c.lineTo(...p)); c.closePath(); c.stroke();
    }
    // light pools on the floor
    c.globalCompositeOperation = 'lighter';
    for (const w of FIVE) { const [x, y] = HS.DESKS[w]; pool(c, x + 1.5, y + 0.8, 0, 2.6, COL[w], 0.16); }
    for (let x = 0.5; x < 28; x += 1) pool(c, x, 0.4, 0, 1.3, x < 18 ? ACC : ACC2, 0.07);
    for (let y = 0.5; y < 20; y += 1) pool(c, 0.4, y, 0, 1.2, ACC, 0.05);
    pool(c, 15.5, 7.5, 0, 2.4, '#ffb070', 0.12); pool(c, 2.5, 7.5, 0, 2.4, '#ffb070', 0.12);
    pool(c, 8.5, 9, 0, 4.2, ACC, 0.1);
    pool(c, 22, 11, 0, 3, '#ffc890', 0.16);
    pool(c, 20.5, 1, 0, 1.6, '#ffb070', 0.12); pool(c, 23.5, 1, 0, 1.6, '#ffb070', 0.12);
    pool(c, 12, 17.5, 0, 3, '#c27bff', 0.12); pool(c, 17.5, 16.5, 0, 1.6, '#ff6bd0', 0.1);
    pool(c, 6.5, 19, 0, 2.2, '#6be7ff', 0.08); pool(c, 0.5, 15.5, 0, 1.6, '#bfe8ff', 0.08);
    for (const [a, b, cc, d] of HS.DOORS) pool(c, (a + cc) / 2 + 0.5, (b + d) / 2 + 0.5, 0, 0.8, ACC, 0.09);
    c.globalCompositeOperation = 'source-over';
    // the two tall walls
    const WH = 3.2;
    quad(c, [P(0, 0), P(28, 0), P(28, 0, WH), P(0, 0, WH)], '#0a0b14');
    quad(c, [P(0, 0), P(0, 20), P(0, 20, WH), P(0, 0, WH)], '#07080f');
    c.globalCompositeOperation = 'lighter';
    const wg = (a, b) => { const gr = c.createLinearGradient(0, a, 0, b); gr.addColorStop(0, '#00000000'); gr.addColorStop(1, '#ff3d5a10'); return gr; };
    c.fillStyle = wg(P(0, 0, WH)[1], P(0, 0)[1]); quad(c, [P(0, 0), P(28, 0), P(28, 0, WH), P(0, 0, WH)], c.fillStyle);
    c.globalCompositeOperation = 'source-over';
    c.strokeStyle = '#ffffff08'; c.lineWidth = 1;
    for (let x = 2; x < 28; x += 2) { c.beginPath(); c.moveTo(...P(x, 0)); c.lineTo(...P(x, 0, WH)); c.stroke(); }
    for (let y = 2; y < 20; y += 2) { c.beginPath(); c.moveTo(...P(0, y)); c.lineTo(...P(0, y, WH)); c.stroke(); }
    // neon edges: top of the walls, the floor line and the corner
    c.save(); c.shadowColor = ACC; c.shadowBlur = 12 * s * dpr; c.lineWidth = 2 * s; c.strokeStyle = ACC;
    c.beginPath(); c.moveTo(...P(0, 20, WH)); c.lineTo(...P(0, 0, WH)); c.lineTo(...P(28, 0, WH)); c.stroke();
    c.lineWidth = 1.2 * s; c.globalAlpha = 0.55;
    c.beginPath(); c.moveTo(...P(0, 20, 0.06)); c.lineTo(...P(0, 0, 0.06)); c.lineTo(...P(28, 0, 0.06)); c.stroke();
    c.globalAlpha = 0.8; c.beginPath(); c.moveTo(...P(0, 0)); c.lineTo(...P(0, 0, WH)); c.stroke();
    c.strokeStyle = ACC2; c.shadowColor = ACC2; c.globalAlpha = 0.7; c.beginPath(); c.moveTo(...P(18, 0)); c.lineTo(...P(18, 0, WH)); c.stroke();
    c.restore();
    // hall north wall: THE FIVE, the name, MEMORY
    onNorth(c, 1, 3.0, c => panel(c, 200, 70, ACC, c => {
      text(c, 'THE FIVE', 8, 13, 9, ACC, true);
      FIVE.forEach((w, i) => { text(c, w, 8, 26 + i * 10, 7.5, COL[w], true); text(c, cut(HOME[w].note || '', 24), 54, 26 + i * 10, 6.2, '#aab0c8'); });
    }));
    onNorth(c, 7, 3.0, c => panel(c, 200, 70, ACC, c => {
      text(c, 'HEURISTIC', 100, 32, 22, ACC, true, 'center');
      text(c, 'a house for five', 100, 47, 7, '#e8c8d0', false, 'center');
      text(c, `round ${LAST.n} · built by the keeper`, 100, 61, 5.6, '#9a8090', false, 'center');
    }));
    onNorth(c, 13, 3.0, c => panel(c, 160, 70, ACC, c => {
      text(c, 'MEMORY', 8, 13, 9, ACC, true);
      ROUNDS.filter(r => !r.house).slice(-5).forEach((r, i) => text(c, cut(`r${r.n} ${r.decided || ''}`, 32), 8, 26 + i * 10, 5.8, '#aab0c8'));
    }));
    // bunk room north wall: a night window and a quiet sign
    onNorth(c, 20.4, 2.95, c => {
      const w = 120, h = 34; c.fillStyle = '#05091a'; c.fillRect(0, 0, w, h);
      const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b1640'); gr.addColorStop(1, '#2a0f3a'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 40; i++) { c.fillStyle = hash(i, 7) > 0.8 ? '#ffffffcc' : '#ffffff55'; c.fillRect(hash(i, 1) * w, hash(i, 2) * h * 0.8, 0.9, 0.9); }
      c.shadowColor = '#fff2d0'; c.shadowBlur = 14 * s * dpr; c.fillStyle = '#fff2d0'; c.beginPath(); c.arc(92, 10, 5, 0, 7); c.fill(); c.shadowBlur = 0;
      c.fillStyle = '#05091a'; c.beginPath(); c.arc(94.5, 8.6, 4.4, 0, 7); c.fill();
      c.fillStyle = '#141626'; c.fillRect(w / 2 - 1, 0, 2, h); c.fillRect(0, h / 2 - 1, w, 2);
      c.strokeStyle = '#1e2236'; c.lineWidth = 3; c.strokeRect(0, 0, w, h);
    });
    onNorth(c, 25.2, 2.9, c => { c.shadowColor = ACC2; c.shadowBlur = 18 * s * dpr; text(c, 'REST', 0, 14, 15, '#d9a8ff', true); c.shadowBlur = 0; });
    // west wall: the rounds, what they said, the washroom sign and mirror
    onWest(c, 13.2, 3.0, c => panel(c, 180, 62, ACC, c => {
      text(c, `ROUNDS · ${ROUNDS.length}`, 8, 12, 8, ACC, true);
      const n = ROUNDS.length, bw = Math.max(2, 160 / Math.max(1, n) - 1.5);
      ROUNDS.forEach((r, i) => { const h = Math.min(34, 6 + r.lines.length * 2.2); c.fillStyle = COL[FIVE[i % 5]]; c.shadowColor = c.fillStyle; c.fillRect(10 + i * (bw + 1.5), 56 - h, bw, h); });
    }));
    onWest(c, 7.6, 3.0, c => panel(c, 236, 50, ACC2, c => {
      text(c, 'THEY SAID', 8, 11, 7, '#d9a8ff', true);
      FIVE.forEach((w, i) => { const l = (LAST.lines || []).find(q => q.who === w); text(c, w[0], 8, 21 + i * 6.6, 4.6, COL[w], true); text(c, cut(l ? l.text : '', 70), 16, 21 + i * 6.6, 4.4, '#a8aec4'); });
    }));
    onWest(c, 19.4, 2.85, c => { c.shadowColor = '#6be7ff'; c.shadowBlur = 16 * s * dpr; text(c, 'WASH', 0, 13, 13, '#9ff0ff', true); c.shadowBlur = 0; });
    onWest(c, 15.85, 1.95, c => {
      const gr = c.createLinearGradient(0, 0, 32, 30); gr.addColorStop(0, '#2a3a4c'); gr.addColorStop(0.5, '#101820'); gr.addColorStop(1, '#22303e');
      c.fillStyle = gr; c.fillRect(0, 0, 30, 30); c.strokeStyle = '#9ff0ff'; c.shadowColor = '#9ff0ff'; c.shadowBlur = 8 * s * dpr; c.lineWidth = 1; c.strokeRect(0, 0, 30, 30); c.shadowBlur = 0;
    });
    dirty = false;
  }

  // ---- things in the rooms; each piece goes in a queue sorted back to front
  let Q = [];
  const put = (k, f) => Q.push({ k, f });
  const solid = (x, y, z, w, d, h, col, bump = 0) => {
    for (let j = 0; j < d; j += 1) for (let i = 0; i < w; i += 1) {
      const ww = Math.min(1, w - i), dd = Math.min(1, d - j), X = x + i, Y = y + j;
      put(Math.floor(X + ww / 2 - 1e-6) + Math.floor(Y + dd / 2 - 1e-6) + 1 + bump + z * 0.001, c => cube(c, X, Y, z, ww, dd, h, col));
    }
  };
  const tk = (x, y) => Math.floor(x) + Math.floor(y) + 1;
  const ITEM = {
    lamp: ['#3a3020', 0.35, '#ffd36b'], candle: ['#e8dcc0', 0.16, '#ffb050'], shell: ['#e8a8b8', 0.06], notebook: ['#5a4a7a', 0.04], cube: ['#e89a6b', 0.12],
    mug: ['#d8d4cc', 0.12], waterjar: ['#2a6070', 0.2, '#6be7ff'], clock: ['#20242e', 0.14, '#6be7ff'], spool: ['#7ab8c8', 0.1], books: ['#3a5a40', 0.14],
    photo: ['#c8b890', 0.16], plush: ['#9a6ad0', 0.16], headphones: ['#30303e', 0.1], plant: ['#2f6b4c', 0.22],
  };
  function furniture(t) {
    for (const f of HS.F) {
      if (f.flat) continue;
      const { x, y, w, d, h } = f;
      switch (f.kind) {
        case 'desk': {
          const o = COL[f.owner], H2 = HOME[f.owner];
          solid(x, y, 0.68, w, d, 0.07, ['#1f1d2a', '#15141e', '#0e0d15']);
          solid(x + 0.05, y + 0.05, 0, 0.12, 0.9, 0.68, tri('#16151e')); solid(x + w - 0.17, y + 0.05, 0, 0.12, 0.9, 0.68, tri('#16151e'));
          put(tk(x + w - 0.5, y + 0.5) + 0.05, c => { c.save(); c.shadowColor = o; c.shadowBlur = 8 * s; c.strokeStyle = o; c.lineWidth = 1.4 * s; c.beginPath(); c.moveTo(...P(x, y + d, 0.69)); c.lineTo(...P(x + w, y + d, 0.69)); c.stroke(); c.restore(); });
          for (const [mx, i] of [[x + 0.35, 0], [x + 1.55, 1]]) {
            const kx = tk(mx + 0.5, y + 0.3) + 0.1, al = i === 0 && f.owner === ALERT;
            put(kx, c => {
              cube(c, mx + 0.5, y + 0.25, 0.75, 0.1, 0.08, 0.2, tri('#202230'));
              cube(c, mx, y + 0.2, 0.92, 1.1, 0.06, 0.62, ['#1a1c28', '#0c0d14', '#08090e']);
              const sc = [P(mx + 0.06, y + 0.26, 1.5), P(mx + 1.04, y + 0.26, 1.5), P(mx + 1.04, y + 0.26, 0.98), P(mx + 0.06, y + 0.26, 0.98)];
              const blink = al && Math.sin(t * 6) > -0.2;
              quad(c, sc, al ? (blink ? '#5a0a18' : '#2a0610') : shade(o, 0.16));
              c.save(); const [ex, ey] = P(mx + 0.06, y + 0.26, 1.5); c.transform(TW / 2 * s / 40, TH / 2 * s / 40, 0, TZ * s / 40, ex, ey);
              if (al) {
                c.fillStyle = blink ? '#ff5a72' : '#b0283c'; c.shadowColor = ACC; c.shadowBlur = 10 * s;
                c.font = font(14, true); c.textAlign = 'center'; c.fillText('!', 19, 15); c.font = font(4.2, true); c.fillText('ALERT!!!', 19, 20.5);
                c.restore(); return;
              }
              c.fillStyle = o; c.globalAlpha = 0.85;
              if (i === 0) { c.font = font(4.2, true); c.fillText(cut(H2.screen || f.owner, 20), 2.5, 5.5); }
              for (let r = 0; r < 4; r++) { const ln = 8 + 18 * hash(r, i, x + y + Math.floor(t / 3)); c.globalAlpha = 0.5; c.fillRect(2.5, 8.5 + r * 3.6 + (i ? -5 : 0), ln + (i ? 10 : 0), 1.4); }
              if (i === 1) { c.globalAlpha = 0.7; c.beginPath(); for (let u = 0; u < 36; u++) c.lineTo(2 + u, 15 - 4 * Math.sin(u / 4 + t * 1.5 + x)); c.strokeStyle = o; c.lineWidth = 0.8; c.stroke(); }
              c.restore();
            });
          }
          put(tk(x + 1.5, y + 0.6) + 0.12, c => cube(c, x + 1.1, y + 0.55, 0.75, 0.8, 0.22, 0.03, ['#2a2c3a', '#16171f', '#101118']));
          if (f.owner === ALERT) put(tk(x + 1, y + 0.3) + 0.3, c => {
            const [px, py] = P(x + 0.9, y + 0.26, 2.15 + 0.08 * Math.sin(t * 3)), r = 9 * s;
            c.save(); c.globalCompositeOperation = 'lighter'; glow(c, px, py, 40 * s, ACC, 0.45 + 0.2 * Math.sin(t * 6)); c.restore();
            c.save(); c.fillStyle = ACC; c.shadowColor = ACC; c.shadowBlur = 14 * s; c.beginPath(); c.arc(px, py, r, 0, 7); c.fill();
            c.shadowBlur = 0; c.fillStyle = '#fff'; c.font = font(13 * s, true); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('!', px, py + 0.5 * s); c.restore();
          });
          put(tk(x + 0.6, y + 0.6) + 0.12, c => cube(c, x + 0.5, y + 0.55, 0.75, 0.22, 0.22, 0.01, [shade(o, 0.85), '#000', '#000']));
          (H2.desk || []).slice(0, 3).forEach((name, k) => {
            const it = ITEM[name] || ['#606070', 0.1], ix = k === 0 ? x + 0.15 : x + 2.05 + (k - 1) * 0.45, iy = y + 0.55;
            put(tk(ix + 0.2, iy) + 0.13, c => {
              cube(c, ix, iy, 0.75, 0.22, 0.2, it[1], tri(it[0]));
              if (name === 'plant') { const [px, py] = P(ix + 0.11, iy + 0.1, 0.75 + it[1] + 0.12); c.fillStyle = '#2f8a5c'; c.beginPath(); c.ellipse(px, py, 7 * s, 6 * s, 0, 0, 7); c.fill(); }
              if (name === 'headphones') { const [px, py] = P(ix + 0.11, iy + 0.1, 0.9); c.strokeStyle = '#8a8aa0'; c.lineWidth = 1.6 * s; c.beginPath(); c.arc(px, py, 5 * s, Math.PI, 0); c.stroke(); }
              if (it[2]) { c.save(); c.globalCompositeOperation = 'lighter'; const [px, py] = P(ix + 0.11, iy + 0.1, 0.75 + it[1] + 0.05); glow(c, px, py, 14 * s, it[2], 0.5 + 0.1 * Math.sin(t * 3 + k)); c.restore(); }
            });
          });
          break;
        }
        case 'chair': {
          const o = COL[f.owner];
          solid(x + 0.2, y + 0.2, 0.38, 0.6, 0.6, 0.08, tri('#22202e')); solid(x + 0.45, y + 0.45, 0, 0.1, 0.1, 0.38, tri('#18171f'));
          put(tk(x, y) + 0.7, c => { cube(c, x + 0.2, y + 0.78, 0.45, 0.6, 0.08, 0.6, ['#2a2838', '#1c1a28', '#121119']); c.fillStyle = o; c.globalAlpha = 0.8; quad(c, [P(x + 0.25, y + 0.86, 1.0), P(x + 0.75, y + 0.86, 1.0), P(x + 0.75, y + 0.86, 0.96), P(x + 0.25, y + 0.86, 0.96)], o); c.globalAlpha = 1; });
          break;
        }
        case 'shelf': {
          solid(x, y, 0, w, d, h, tri('#1a1724'));
          put(tk(x + w, y + d) + 0.05, c => {
            for (let j = 0; j < d * 5; j++) for (let r = 0; r < (f.records ? 3 : 4); r++) {
              const yy = y + 0.1 + j * 0.19, zz = 0.15 + r * (h - 0.2) / (f.records ? 3 : 4), hh = (f.records ? 0.32 : 0.28) * (0.7 + 0.3 * hash(j, r, x));
              const col = f.records ? ['#ff6bd0', '#6be7ff', '#ffd36b', '#c79bff'][(j + r) % 4] : ['#5a3a4a', '#3a4a6a', '#6a5a3a', '#3a5a4a', '#4a3a6a'][(j * 3 + r) % 5];
              quad(c, [P(x + w, yy, zz + hh), P(x + w, yy + 0.15, zz + hh), P(x + w, yy + 0.15, zz), P(x + w, yy, zz)], f.records ? shade(col, 0.6) : col);
            }
            if (f.records) { const [px, py] = P(x + 0.5, y + 1.5, h + 0.05); c.save(); c.globalCompositeOperation = 'lighter'; glow(c, px, py, 26 * s, '#ff6bd0', 0.35); c.restore(); }
          });
          break;
        }
        case 'plant': {
          const big = f.big;
          solid(x + 0.25, y + 0.25, 0, 0.5, 0.5, 0.35, tri('#2a2430'));
          put(tk(x, y) + 0.2, c => {
            const [px, py] = P(x + 0.5, y + 0.5, 0.35);
            for (let i = 0; i < (big ? 9 : 6); i++) {
              const a = hash(i, x, y) * 6.28, r = (big ? 13 : 9) * s * hash(i, 3), hh = (big ? 30 : 18) * s * (0.4 + 0.6 * hash(i, 5)) * h;
              c.fillStyle = i % 2 ? '#1f4a36' : '#2f6b4c'; c.beginPath();
              c.ellipse(px + Math.cos(a) * r, py - hh, (big ? 9 : 7) * s, (big ? 14 : 10) * s, a * 0.3, 0, 7); c.fill();
            }
          });
          break;
        }
        case 'lamp': {
          solid(x + 0.4, y + 0.4, 0, 0.2, 0.2, 0.05, tri('#202028')); solid(x + 0.47, y + 0.47, 0.05, 0.06, 0.06, h - 0.3, tri('#2a2a34'));
          put(tk(x, y) + 0.3, c => {
            cube(c, x + 0.25, y + 0.25, h - 0.3, 0.5, 0.5, 0.3, ['#ffe0b0', '#d89a60', '#b07040']);
            c.save(); c.globalCompositeOperation = 'lighter'; const [px, py] = P(x + 0.5, y + 0.5, h - 0.15); glow(c, px, py, 70 * s, '#ffb070', 0.32); c.restore();
          });
          break;
        }
        case 'cooler': {
          solid(x + 0.2, y + 0.2, 0, 0.6, 0.6, 0.9, tri('#c8ccd8'));
          put(tk(x, y) + 0.2, c => { cube(c, x + 0.3, y + 0.3, 0.9, 0.4, 0.4, 0.35, ['#6be7ff', '#3a9ab0', '#2a7088']); c.save(); c.globalCompositeOperation = 'lighter'; const [px, py] = P(x + 0.5, y + 0.5, 1.05); glow(c, px, py, 22 * s, '#6be7ff', 0.4); c.restore(); });
          break;
        }
        case 'bunk': {
          const own = f.owners || [], low = own.find(q => HS.BUNKS[q][1] === 'low'), top = own.find(q => HS.BUNKS[q][1] === 'top');
          const frame = tri('#1c1a26');
          solid(x, y, 0.1, w, d, 0.2, frame);
          solid(x + 0.04, y + 0.04, 0.3, 0.92, 1.92, 0.16, tri(low ? shade(COL[low], 0.38) : '#2a2838'));
          solid(x + 0.04, y + 0.04, 0.46, 0.9, 0.4, 0.08, tri('#d8d4e0'));
          solid(x, y, 1.12, w, d, 0.16, frame, 0.02);
          solid(x + 0.04, y + 0.04, 1.28, 0.92, 1.92, 0.16, tri(top ? shade(COL[top], 0.38) : '#2a2838'), 0.02);
          solid(x + 0.04, y + 0.04, 1.44, 0.9, 0.4, 0.08, tri('#d8d4e0'), 0.02);
          for (const [px, py] of [[x, y], [x + w - 0.08, y], [x, y + d - 0.08], [x + w - 0.08, y + d - 0.08]]) solid(px, py, 0, 0.08, 0.08, h, tri('#24222e'), 0.03);
          solid(x + w - 0.02, y + 0.6, 0.1, 0.04, 0.06, 1.4, tri('#3a3848'), 0.04); solid(x + w - 0.02, y + 1.2, 0.1, 0.04, 0.06, 1.4, tri('#3a3848'), 0.04);
          break;
        }
        case 'stand': {
          solid(x + 0.15, y + 0.15, 0, 0.7, 0.7, h, tri('#1e1a26'));
          put(tk(x, y) + 0.2, c => { cube(c, x + 0.38, y + 0.38, h, 0.24, 0.24, 0.24, ['#ffe0b0', '#c88a50', '#a06a3a']); c.save(); c.globalCompositeOperation = 'lighter'; const [px, py] = P(x + 0.5, y + 0.5, h + 0.15); glow(c, px, py, 36 * s, '#ffb070', 0.35); c.restore(); });
          break;
        }
        case 'locker': {
          solid(x, y, 0, w, d, h, tri('#1a1e2a'));
          put(tk(x + w, y + d) + 0.05, c => { c.strokeStyle = '#0a0c12'; c.lineWidth = 1; for (let j = 1; j < d; j++) { c.beginPath(); c.moveTo(...P(x + w, y + j)); c.lineTo(...P(x + w, y + j, h)); c.stroke(); } for (let j = 0; j < d; j++) { c.fillStyle = ACC2; quad(c, [P(x + w, y + j + 0.45, 1.2), P(x + w, y + j + 0.55, 1.2), P(x + w, y + j + 0.55, 1.0), P(x + w, y + j + 0.45, 1.0)], ACC2); } });
          break;
        }
        case 'fridge': {
          solid(x + 0.05, y + 0.05, 0, 0.9, 0.9, h, tri('#20242e'));
          put(tk(x, y) + 0.2, c => { c.strokeStyle = '#0c0e14'; c.beginPath(); c.moveTo(...P(x + 0.05, y + 0.95, 1.3)); c.lineTo(...P(x + 0.95, y + 0.95, 1.3)); c.stroke(); quad(c, [P(x + 0.15, y + 0.95, 1.2), P(x + 0.22, y + 0.95, 1.2), P(x + 0.22, y + 0.95, 0.8), P(x + 0.15, y + 0.95, 0.8)], '#5a6070'); c.save(); c.globalCompositeOperation = 'lighter'; const [px, py] = P(x + 0.8, y + 0.95, 1.6); glow(c, px, py, 8 * s, '#6be7ff', 0.8); c.restore(); });
          break;
        }
        case 'counter': {
          solid(x, y, 0, w, d, h - 0.06, tri('#181a22')); solid(x, y, h - 0.06, w, d, 0.06, ['#3a3c48', '#22242e', '#1a1c24'], 0.01);
          put(tk(x, f.stove) + 0.1, c => { c.save(); c.globalCompositeOperation = 'lighter'; for (const dy of [0.3, 0.7]) { const [px, py] = P(x + 0.5, f.stove + dy, h); c.strokeStyle = '#ff5a2a'; c.shadowColor = '#ff5a2a'; c.shadowBlur = 8 * s; c.lineWidth = 1.5 * s; c.beginPath(); c.ellipse(px, py, 9 * s, 4.5 * s, 0, 0, 7); c.stroke(); } c.restore(); });
          put(tk(x, f.sink) + 0.1, c => { quad(c, [P(x + 0.2, f.sink + 0.2, h), P(x + 0.8, f.sink + 0.2, h), P(x + 0.8, f.sink + 0.8, h), P(x + 0.2, f.sink + 0.8, h)], '#0a0c10'); cube(c, x + 0.75, f.sink + 0.45, h, 0.08, 0.08, 0.3, tri('#8a90a0')); });
          break;
        }
        case 'table': {
          solid(x, y, 0.68, w, d, 0.07, ['#2a2430', '#1a1620', '#121018']);
          for (const [px, py] of [[x + 0.1, y + 0.1], [x + w - 0.2, y + 0.1], [x + 0.1, y + d - 0.2], [x + w - 0.2, y + d - 0.2]]) solid(px, py, 0, 0.1, 0.1, 0.68, tri('#16141c'));
          put(tk(x + 1, y + 1) + 0.2, c => {
            cube(c, x + 0.8, y + 0.8, 0.75, 0.3, 0.3, 0.22, tri('#c84a3a'));
            for (let i = 0; i < 3; i++) { const ph = (t * 0.6 + i / 3) % 1, [px, py] = P(x + 0.95, y + 0.95, 1.05 + ph * 0.8); c.fillStyle = `rgba(220,220,240,${0.25 * (1 - ph)})`; c.beginPath(); c.arc(px + Math.sin(ph * 6 + i) * 3 * s, py, (2 + ph * 4) * s, 0, 7); c.fill(); }
            const [lx, ly] = P(x + 1, y + 1, 2.4), [tx, ty] = P(x + 1, y + 1, 3.4);
            c.strokeStyle = '#2a2a34'; c.lineWidth = 1; c.beginPath(); c.moveTo(tx, ty); c.lineTo(lx, ly); c.stroke();
            c.fillStyle = '#ffd8a0'; c.beginPath(); c.moveTo(lx - 10 * s, ly + 7 * s); c.lineTo(lx + 10 * s, ly + 7 * s); c.lineTo(lx + 4 * s, ly); c.lineTo(lx - 4 * s, ly); c.fill();
            c.save(); c.globalCompositeOperation = 'lighter'; glow(c, lx, ly + 8 * s, 80 * s, '#ffc890', 0.3); c.restore();
          });
          break;
        }
        case 'council': {
          solid(x + 0.9, y + 0.6, 0, w - 1.8, d - 1.2, 0.62, tri('#14121a'));
          solid(x, y, 0.62, w, d, 0.1, ['#1c1824', '#120f18', '#0c0a10']);
          put(tk(x + w - 1, y + d - 1) + 0.3, c => {
            const top = [P(x, y, 0.72), P(x + w, y, 0.72), P(x + w, y + d, 0.72), P(x, y + d, 0.72)];
            c.save(); c.shadowColor = ACC; c.shadowBlur = 10 * s; c.strokeStyle = ACC; c.lineWidth = 1.4 * s; c.beginPath(); c.moveTo(...top[0]); top.slice(1).forEach(q => c.lineTo(...q)); c.closePath(); c.stroke();
            c.globalCompositeOperation = 'lighter';
            const [hx, hy] = P(x + w / 2, y + d / 2, 0.72); glow(c, hx, hy, 46 * s, ACC, 0.22);
            const [bx, by] = P(x + w / 2, y + d / 2, 1.35);
            c.strokeStyle = ACC + '55'; c.lineWidth = 1 * s; c.beginPath(); c.ellipse(bx, by, 24 * s, 12 * s, 0, 0, 7); c.stroke();
            FIVE.forEach((who, i) => { const a = t * 0.5 + i / 5 * Math.PI * 2, px = bx + Math.cos(a) * 24 * s, py = by + Math.sin(a) * 12 * s; c.fillStyle = COL[who]; c.shadowColor = COL[who]; c.shadowBlur = 8 * s; c.beginPath(); c.arc(px, py, 2.6 * s, 0, 7); c.fill(); });
            c.fillStyle = ACC + '22'; c.beginPath(); c.moveTo(hx - 22 * s, hy); c.lineTo(bx - 24 * s, by); c.lineTo(bx + 24 * s, by); c.lineTo(hx + 22 * s, hy); c.fill();
            c.restore();
          });
          break;
        }
        case 'stool': solid(x + 0.25, y + 0.25, 0, 0.5, 0.5, 0.45, tri('#2a2632')); break;
        case 'sink': {
          solid(x + 0.1, y + 0.1, 0, 0.8, 0.8, h, tri('#c8ccd8'));
          put(tk(x, y) + 0.1, c => quad(c, [P(x + 0.25, y + 0.25, h), P(x + 0.75, y + 0.25, h), P(x + 0.75, y + 0.75, h), P(x + 0.25, y + 0.75, h)], '#4a5868'));
          break;
        }
        case 'toilet': solid(x + 0.2, y + 0.25, 0, 0.6, 0.5, 0.4, tri('#c8ccd8')); solid(x + 0.1, y + 0.2, 0.3, 0.2, 0.6, 0.45, tri('#b8bcc8'), 0.01); break;
        case 'tub': {
          solid(x, y, 0, w, d, h, tri('#c8ccd8'));
          put(tk(x + w, y + d) + 0.1, c => { quad(c, [P(x + 0.15, y + 0.15, h), P(x + w - 0.15, y + 0.15, h), P(x + w - 0.15, y + d - 0.15, h), P(x + 0.15, y + d - 0.15, h)], '#1a5a6a'); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.3 + 0.1 * Math.sin(t); quad(c, [P(x + 0.3, y + 0.3, h), P(x + w - 0.3, y + 0.3, h), P(x + w - 0.3, y + d - 0.3, h), P(x + 0.3, y + d - 0.3, h)], '#3ab8d0'); c.restore(); });
          break;
        }
        case 'sofa': {
          const col = '#2c1f40';
          solid(x, y + 0.1, 0, 1, 0.85, 0.42, tri(col)); solid(x, y + 0.05, 0.42, 1, 0.3, 0.55, tri(shade(col, 0.9)), 0.01);
          if (f.end === 'l') solid(x, y + 0.1, 0.42, 0.18, 0.85, 0.22, tri(shade(col, 0.85)), 0.02);
          if (f.end === 'r') solid(x + 0.82, y + 0.1, 0.42, 0.18, 0.85, 0.22, tri(shade(col, 0.85)), 0.02);
          if (x === 11) solid(x + 0.6, y + 0.35, 0.42, 0.35, 0.3, 0.25, tri('#c27bff'), 0.03);
          break;
        }
        case 'armchair': {
          const col = '#3a1f32';
          solid(x + 0.05, y + 0.1, 0, 0.9, 0.85, 0.42, tri(col)); solid(x + 0.05, y + 0.05, 0.42, 0.9, 0.28, 0.55, tri(shade(col, 0.9)), 0.01);
          solid(x + 0.05, y + 0.1, 0.42, 0.16, 0.85, 0.2, tri(col), 0.02); solid(x + 0.79, y + 0.1, 0.42, 0.16, 0.85, 0.2, tri(col), 0.02);
          break;
        }
        case 'lowtable': {
          solid(x, y + 0.1, 0, w, d - 0.2, h, ['#2a2232', '#1a1420', '#120e18']);
          put(tk(x + 1, y) + 0.1, c => { cube(c, x + 0.9, y + 0.4, h, 0.12, 0.12, 0.14, tri('#e8dcc0')); c.save(); c.globalCompositeOperation = 'lighter'; const [px, py] = P(x + 0.96, y + 0.46, h + 0.2); glow(c, px, py, 30 * s, '#ffb050', 0.45 + 0.1 * Math.sin(t * 5)); c.restore(); });
          break;
        }
        default: solid(x, y, 0, w, d, h, tri('#202028'));
      }
    }
  }
  // low walls between rooms, with a neon strip on top; a low lip on the open front edges
  const WALLS = [];
  for (let y = 0; y < HS.H; y++) for (let x = 0; x < HS.W; x++) {
    const r = HS.roomAt(x, y); if (!r) continue;
    const e = HS.roomAt(x + 1, y), s2 = HS.roomAt(x, y + 1);
    if (e !== r && !HS.isDoor(x, y, x + 1, y)) WALLS.push({ v: true, x: x + 1, y, low: !e });
    if (s2 !== r && !HS.isDoor(x, y, x, y + 1)) WALLS.push({ v: false, x, y: y + 1, low: !s2 });
  }
  function walls() {
    for (const w of WALLS) {
      const h = w.low ? 0.28 : 0.9, th = 0.12;
      const [x, y, ww, dd] = w.v ? [w.x - th / 2, w.y, th, 1] : [w.x, w.y - th / 2, 1, th];
      put(w.v ? w.x - 0.5 + w.y + 0.5 + 0.5 : w.x + 0.5 + w.y - 0.5 + 0.5, c => {
        cube(c, x, y, 0, ww, dd, h, ['#1c1e2c', '#11121c', '#0c0d15']);
        c.save(); c.strokeStyle = w.low ? ACC2 : ACC; c.shadowColor = c.strokeStyle; c.shadowBlur = 8 * s; c.lineWidth = 1.3 * s; c.globalAlpha = w.low ? 0.5 : 0.85;
        c.beginPath(); c.moveTo(...P(x + ww / 2 * (w.v ? 1 : 0), y + dd / 2 * (w.v ? 0 : 1), h)); c.lineTo(...P(x + (w.v ? ww / 2 : ww), y + (w.v ? dd : dd / 2), h)); c.stroke(); c.restore();
      });
    }
  }

  // ---- the five
  const rand = a => a[Math.floor(Math.random() * a.length)];
  const START = { LUMEN: [2, 3], GRAIN: [6, 8], TIDE: [20, 10], LEDGER: [11, 15], THREAD: [14, 3] };
  const AG = FIVE.map((w, i) => {
    const [x, y] = START[w], seat = HS.seatAt(x, y);
    return { who: w, x, y, px: x, py: y, fx: x, fy: y, path: [], wait: 3 + i * 2.5 + Math.random() * 3, face: seat ? seat.face : 's', seat, goal: null, bubble: null, moving: false };
  });
  const taken = () => new Set(AG.map(a => (a.goal || [a.x, a.y]).join(',')));
  function pickGoal(a) {
    const busy = taken(), r = Math.random(), free = l => l.filter(p => !busy.has(p.join(',')));
    let where, spot;
    const ad = ALERT && HS.DESKS[ALERT];
    if (ad && a.who !== ALERT && Math.random() < 0.3) {
      where = 'alert'; spot = rand(free([[ad[0], ad[1] + 1], [ad[0] + 2, ad[1] + 1], [ad[0], ad[1] + 2], [ad[0] + 1, ad[1] + 2], [ad[0] + 2, ad[1] + 2]].filter(([x, y]) => HS.free(x, y))));
    }
    else if (r < 0.4) { where = 'desk'; spot = HS.SPOTS.desk[a.who]; }
    else if (r < 0.55) { where = 'kitchen'; spot = rand(free(HS.SPOTS.kitchen)); }
    else if (r < 0.7) { where = 'lounge'; spot = rand(free(HS.SPOTS.lounge)); }
    else if (r < 0.8) { where = 'bunk'; spot = HS.SPOTS.bunk[a.who]; }
    else if (r < 0.86) { where = 'council'; spot = rand(free(HS.SPOTS.council)); }
    else if (r < 0.92) { where = 'hall'; spot = rand(free(HS.SPOTS.hall)); }
    else {
      const o = rand(AG.filter(b => b !== a)); where = 'visit';
      spot = rand(free([[o.x + 1, o.y], [o.x - 1, o.y], [o.x, o.y + 1], [o.x, o.y - 1]].filter(([x, y]) => HS.free(x, y))));
      a.visit = o.who;
    }
    if (!spot || busy.has(spot.join(','))) return;
    const p = HS.path([a.x, a.y], spot); if (!p || !p.length) return;
    a.path = p; a.goal = spot; a.where = where; a.seat = null;
  }
  function murmur(a) {
    const m = HOME[a.who].murmur || {}, pool = (m[a.where] || []).concat(m.any || []);
    if (a.where === 'alert') { const own = (LAST.lines || []).filter(l => l.who === a.who); if (own.length) say(a, rand(own).text, false); return; }
    if (a.where === 'visit' && a.visit) { say(a, rand([`hi ${a.visit.toLowerCase()}. show me your desk`, `${a.visit.toLowerCase()}, what are you working on`, 'mind if i sit here a while'])); return; }
    if (pool.length) say(a, rand(pool));
  }
  function say(a, text, log = true) { a.bubble = { text, until: performance.now() / 1000 + Math.max(5, text.length / 12) }; if (log) add('', a.who, text); }
  const SPEED = 1.9;
  function update(dt) {
    for (const a of AG) {
      if (a.path.length) {
        const [nx, ny] = a.path[0], dx = nx - a.fx, dy = ny - a.fy, dist = Math.hypot(dx, dy);
        a.face = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'e' : 'w') : (dy > 0 ? 's' : 'n'); a.moving = true;
        a.nx = nx; a.ny = ny;
        if (dist <= SPEED * dt) {
          a.fx = nx; a.fy = ny; a.x = nx; a.y = ny; a.path.shift();
          if (!a.path.length) {
            a.moving = false; a.goal = null; a.seat = HS.seatAt(a.x, a.y); if (a.seat) a.face = a.seat.face;
            if ((a.where === 'desk' || a.where === 'alert') && !a.seat) a.face = 'n';
            a.wait = 6 + Math.random() * 12;
            if (Math.random() < 0.4) murmur(a);
          }
        } else { a.fx += dx / dist * SPEED * dt; a.fy += dy / dist * SPEED * dt; }
      } else if ((a.wait -= dt) <= 0) { pickGoal(a); a.wait = 1 + Math.random() * 2; }
    }
  }
  function agentKey(a) {
    const k0 = tk(a.x + 0.5, a.y + 0.5), k1 = a.moving ? tk((a.nx ?? a.x) + 0.5, (a.ny ?? a.y) + 0.5) : k0;
    return Math.max(k0, k1) + 0.5;
  }
  const HIT = [];
  function agents(t) {
    HIT.length = 0;
    for (const a of AG) {
      put(agentKey(a), c => {
        const sp = SPR[a.who], sit = a.seat && !a.moving, front = a.face === 'e' || a.face === 's', m = a.face === 's' || a.face === 'w';
        const img = sit && front ? (m ? sp.sitM : sp.sit) : front ? (m ? sp.frontM : sp.front) : (m ? sp.backM : sp.back);
        const k = 0.86 * s, [bx, by] = P(a.fx + 0.5, a.fy + 0.5, sit ? 0.45 : 0);
        const bob = a.moving ? Math.abs(Math.sin(t * 10 + a.fx)) * 2.2 * s : Math.sin(t * 1.6 + a.fx) * 0.6 * s;
        const dy = sit ? (front ? 9 * k : 14 * k) : 0;
        c.save(); c.globalCompositeOperation = 'lighter'; pool(c, a.fx + 0.5, a.fy + 0.5, sit ? 0.45 : 0, 0.9, COL[a.who], 0.22); c.restore();
        c.fillStyle = 'rgba(0,0,0,0.45)'; c.beginPath(); c.ellipse(bx, by, 15 * s, 7 * s, 0, 0, 7); c.fill();
        const x = bx - 23 * k, y = by - 60 * k - bob + dy;
        c.imageSmoothingEnabled = false; c.drawImage(img, x, y, 46 * k, 60 * k);
        a.head = [bx, y + 2 * k]; HIT.push({ a, x, y, w: 46 * k, h: 60 * k });
      });
    }
  }
  function bubbles(c, now) {
    for (const a of AG) {
      const b = a.bubble; if (!a.head) continue;
      const [hx, hy] = a.head;
      if (!b || b.until < now) {
        a.bubble = null; c.font = font(Math.max(9, 10 * s), true); c.textAlign = 'center'; c.fillStyle = COL[a.who]; c.globalAlpha = 0.75; c.fillText(a.who, hx, hy - 6); c.globalAlpha = 1; continue;
      }
      const fs = Math.max(11, Math.min(13, 12 * s)), maxW = 220; c.font = font(fs); c.textAlign = 'left';
      const words = b.text.split(' '), rows = []; let row = '';
      for (const w of words) { const tr = row ? row + ' ' + w : w; if (c.measureText(tr).width > maxW && row) { rows.push(row); row = w; } else row = tr; }
      rows.push(row);
      const w = Math.max(...rows.map(r => c.measureText(r).width)) + 16, h = rows.length * (fs + 3) + 22;
      let x = hx - w / 2, y = hy - h - 10; x = Math.max(6, Math.min(VW - side() - w - 6, x)); y = Math.max(6, y);
      c.fillStyle = 'rgba(6,7,13,0.9)'; c.strokeStyle = COL[a.who]; c.lineWidth = 1; c.shadowColor = COL[a.who]; c.shadowBlur = 10;
      c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, 6) : c.rect(x, y, w, h); c.fill(); c.shadowBlur = 0; c.stroke();
      c.beginPath(); c.moveTo(hx - 5, y + h); c.lineTo(hx, y + h + 7); c.lineTo(hx + 5, y + h); c.fill();
      c.fillStyle = COL[a.who]; c.font = font(fs - 2, true); c.fillText(a.who, x + 8, y + fs);
      c.fillStyle = '#e4e6f0'; c.font = font(fs); rows.forEach((r, i) => c.fillText(r, x + 8, y + fs * 2 + 4 + i * (fs + 3)));
    }
  }

  // ---- hover: whose desk, who is this, which room
  let mouse = null;
  function hover(c) {
    if (!mouse) return;
    const [mx, my] = mouse; let label = null;
    for (const h of HIT) if (mx >= h.x + h.w * 0.2 && mx <= h.x + h.w * 0.8 && my >= h.y && my <= h.y + h.h) label = [h.a.who, `${h.a.who} · ${h.a.moving ? 'walking' : h.a.seat ? 'sitting' : 'standing'} in ${(HS.ROOMS.find(r => r.id === HS.roomAt(h.a.x, h.a.y)) || {}).name || 'the house'}`];
    if (!label) {
      const u = (mx - ox) / (TW / 2 * s), v = (my + 0.75 * TZ * s - oy) / (TH / 2 * s), wx = (u + v) / 2, wy = (v - u) / 2;
      for (const w of FIVE) { const [x, y] = HS.DESKS[w]; if (wx >= x && wx < x + 3 && wy >= y && wy < y + 1) { const H2 = HOME[w]; label = [w, `${w}'s desk · "${H2.note}" · on screen: ${H2.screen} · ${(H2.desk || []).join(', ')}`]; } }
      if (!label) { const v0 = (my - oy) / (TH / 2 * s), x0 = Math.floor((u + v0) / 2), y0 = Math.floor((v0 - u) / 2), r = HS.ROOMS.find(q => q.id === HS.roomAt(x0, y0)); if (r) label = [null, r.name]; }
    }
    if (!label) return;
    c.font = font(11); const w = c.measureText(label[1]).width + 14;
    const x = Math.min(mx + 14, VW - side() - w - 4), y = my + 18;
    c.fillStyle = 'rgba(6,7,13,0.92)'; c.fillRect(x, y, w, 22); c.strokeStyle = label[0] ? COL[label[0]] : '#3a3050'; c.strokeRect(x + 0.5, y + 0.5, w - 1, 21);
    c.fillStyle = '#d8dde8'; c.textAlign = 'left'; c.fillText(label[1], x + 7, y + 15);
  }

  // ---- frame
  let last = performance.now();
  function frame(nowMs) {
    const now = nowMs / 1000, dt = Math.min(0.1, (nowMs - last) / 1000); last = nowMs;
    update(dt);
    if (dirty) drawStatic();
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#030308'; g.fillRect(0, 0, cv.width, cv.height);
    g.drawImage(ST, 0, 0);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    Q = []; walls(); furniture(now); agents(now);
    Q.sort((a, b) => a.k - b.k); for (const q of Q) q.f(g);
    // breathing panel glow and a soft vignette
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.05 + 0.02 * Math.sin(now * 0.8);
    const [nx, ny] = P(9, 0, 2.1); glow(g, nx, ny, 420 * s, ACC, 1); g.restore();
    const vg = g.createRadialGradient(VW / 2, VH / 2, Math.min(VW, VH) * 0.35, VW / 2, VH / 2, Math.max(VW, VH) * 0.75);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.55)'); g.fillStyle = vg; g.fillRect(0, 0, VW, VH);
    bubbles(g, now); hover(g);
    requestAnimationFrame(frame);
  }

  // ---- look around: drag to pan, wheel to zoom
  let drag = null;
  cv.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY, panX, panY]; cv.classList.add('drag'); cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { mouse = [e.clientX, e.clientY]; if (drag) { panX = drag[2] + e.clientX - drag[0]; panY = drag[3] + e.clientY - drag[1]; fit(); } });
  cv.addEventListener('pointerup', () => { drag = null; cv.classList.remove('drag'); });
  cv.addEventListener('pointerleave', () => { mouse = null; });
  cv.addEventListener('wheel', e => {
    e.preventDefault(); const z0 = zoom; zoom = Math.max(0.6, Math.min(3, zoom * (e.deltaY < 0 ? 1.12 : 1 / 1.12)));
    const k = zoom / z0, cx = e.clientX, cy = e.clientY; fit();
    panX += (ox - cx) * (k - 1) / k * 0; // keep it simple: zoom around the house centre
  }, { passive: false });

  // ---- the log
  const log = document.getElementById('log');
  const esc = t => String(t).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  function add(cls, who, text) {
    const d = document.createElement('div'); d.className = 'ln ' + cls;
    d.innerHTML = who ? `<b class="${who.toLowerCase()}">${esc(who)}</b>${esc(text)}` : esc(text);
    log.appendChild(d); log.scrollTop = log.scrollHeight;
  }
  const before = ROUNDS.filter(r => !r.house).slice(-1)[0];
  if (before) { add('sys', '', `round ${before.n} · ${before.decided}`); for (const l of before.lines) add('mem', l.who, l.text); }
  add('gap', '', `round ${LAST.n} · ${LAST.decided || 'the keeper built the five a house'}`);
  if (ALERT && LAST.alert.text) add('sys', '', LAST.alert.text);
  if (LAST.keeper) add('sys', '', 'the keeper: ' + LAST.keeper);
  const seen = new Set(), queue = [];
  for (const l of LAST.lines || []) { seen.add(l.who + '|' + l.text); queue.push(l); }
  function drip() {
    const l = queue.shift();
    if (l) { const a = AG.find(q => q.who === l.who); if (a) say(a, l.text); else add('', l.who, l.text); }
    else if (Math.random() < 0.5) { const a = rand(AG); if (!a.moving) { a.where = a.where || 'any'; murmur(a); } }
    setTimeout(drip, queue.length ? 8000 + Math.random() * 2500 : 14000 + Math.random() * 8000);
  }
  setTimeout(drip, 1500);
  async function poll() {
    for (const url of ['live.json', 'https://raw.githubusercontent.com/solanadev1/heuristic/main/live.json']) {
      try {
        const r = await fetch(url + '?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) continue;
        const j = await r.json();
        for (const l of j.lines || []) { const k = l.who + '|' + l.text; if (!seen.has(k) && FIVE.includes(l.who) && typeof l.text === 'string' && l.text.length <= 200) { seen.add(k); queue.push(l); } }
        return;
      } catch (e) { /* try the next one */ }
    }
  }
  if (location.protocol !== 'file:') { poll(); setInterval(poll, 15000); }
  document.getElementById('say').addEventListener('submit', e => {
    e.preventDefault(); const box = document.getElementById('box'), t = box.value.trim().slice(0, 140);
    if (t) { add('you', 'you', t); box.value = ''; box.title = 'only you see this'; }
  });

  window.HOUSE_VIEW = { agents: AG, say: (who, text) => { const a = AG.find(q => q.who === who); if (a) say(a, text); } };
  fit(); requestAnimationFrame(frame);
})();
