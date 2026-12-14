// Tiny isometric pixel renderer: flat buffer, per-pixel face shaders, screen-space lights.
let W, H, SC, OX = 0, OY = 0, buf, em, depth;
// curZ: depth of the object being baked. over: live layer {rgba, glow, depth, z}; when set, draws go there.
let curZ = -1e9, over = null;
const hexCache = {};
function rgb(h) {
  let c = hexCache[h];
  if (!c) { const s = h[0] === '!' ? h.slice(1) : h; c = hexCache[h] = [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)]; }
  return c;
}
const shade = (h, k) => { const c = rgb(h); return (h[0] === '!' ? '!' : '') + '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, '0')).join(''); };
const hash = (a, b = 0, c = 0) => { let n = (a * 374761393 + b * 668265263 + c * 1442695041) | 0; n = (n ^ (n >>> 13)) * 1274126177 | 0; return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };

function init(w, h, sc) { W = w; H = h; SC = sc; buf = new Uint8ClampedArray(W * H * 3); em = new Uint8Array(W * H); depth = new Float32Array(W * H).fill(-1e9); }
// flag: 0 lit, 1 glowing, 2 character (lit with a floor), 3 interface
function put(x, y, col, flag) {
  x |= 0; y |= 0;
  if (x < 0 || y < 0 || x >= W || y >= H || !col) return;
  const i = y * W + x, c = rgb(col);
  if (over) {
    if (over.depth[i] > over.z) return;
    const j = i * 4, d = over.rgba, lit = (flag !== undefined ? flag : (col[0] === '!' ? 1 : 0)) === 1;
    d[j] = c[0]; d[j + 1] = c[1]; d[j + 2] = c[2]; d[j + 3] = 255;
    if (lit) { const g = over.glow; g[j] = c[0]; g[j + 1] = c[1]; g[j + 2] = c[2]; g[j + 3] = 255; } else over.glow[j + 3] = 0;
    return;
  }
  depth[i] = curZ;
  buf[i * 3] = c[0]; buf[i * 3 + 1] = c[1]; buf[i * 3 + 2] = c[2];
  em[i] = flag !== undefined ? flag : (col[0] === '!' ? 1 : 0);
}
function blend(x, y, col, a) {
  x |= 0; y |= 0;
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const c = rgb(col);
  if (over) {
    const p = y * W + x, j = p * 4, d = over.rgba;
    if (over.depth[p] > over.z) return;
    if (d[j + 3] === 0) { d[j] = c[0]; d[j + 1] = c[1]; d[j + 2] = c[2]; d[j + 3] = a * 255; }
    else { for (let k = 0; k < 3; k++) d[j + k] = d[j + k] * (1 - a) + c[k] * a; d[j + 3] = Math.max(d[j + 3], a * 255); over.glow[j + 3] = 0; }
    return;
  }
  const i = (y * W + x) * 3;
  for (let k = 0; k < 3; k++) buf[i + k] = buf[i + k] * (1 - a) + c[k] * a;
}
const P = (x, y, z = 0) => [OX + x - y, OY + (x + y) / 2 - z];
const call = (f, u, v) => typeof f === 'function' ? f(u, v) : f;

function topFace(x, y, z, dx, dy, f) {
  const x0 = Math.floor(OX + x - y - dy), x1 = Math.ceil(OX + x + dx - y), y0 = Math.floor(OY + (x + y) / 2 - z), y1 = Math.ceil(OY + (x + dx + y + dy) / 2 - z);
  for (let sy = Math.max(0, y0); sy < Math.min(H, y1); sy++) for (let sx = Math.max(0, x0); sx < Math.min(W, x1); sx++) {
    const a = sx + 0.5 - OX, b = 2 * (sy + 0.5 - OY + z), u = (a + b) / 2 - x, v = (b - a) / 2 - y;
    if (u >= 0 && v >= 0 && u < dx && v < dy) put(sx, sy, call(f, u, v));
  }
}
function side(x, y, z, len, dz, f, east) { // east: plane x = const, u runs along y; otherwise plane y = const, u along x
  const x0 = Math.floor(east ? OX + x - y - len : OX + x - y), x1 = x0 + Math.ceil(len) + 1;
  const y0 = Math.floor(OY + (x + y) / 2 - z - dz), y1 = Math.ceil(OY + (x + y + len) / 2 - z);
  for (let sx = Math.max(0, x0); sx < Math.min(W, x1); sx++) {
    const a = sx + 0.5 - OX, u = east ? x - a - y : a + y - x;
    if (u < 0 || u >= len) continue;
    const s = east ? x + y + u : x + u + y;
    for (let sy = Math.max(0, y0); sy < Math.min(H, y1); sy++) {
      const v = OY + s / 2 - (sy + 0.5) - z;
      if (v >= 0 && v < dz) put(sx, sy, call(f, u, v));
    }
  }
}
function box(x, y, z, dx, dy, dz, t, s, e) {
  if (typeof t === 'string') { s = s || shade(t, 0.68); e = e || shade(t, 0.46); }
  topFace(x, y, z + dz, dx, dy, t);
  side(x, y + dy, z, dx, dz, s, false);
  side(x + dx, y, z, dy, dz, e, true);
}

// objects are boxes in the world, painted back to front
let objs = [];
function obj(x, y, z, dx, dy, dz, draw) { objs.push({ x, y, z, dx, dy, dz, draw, before: [], seen: 0 }); }
const block = (x, y, z, dx, dy, dz, t, s, e) => obj(x, y, z, dx, dy, dz, () => box(x, y, z, dx, dy, dz, t, s, e));
function flush() {
  const bb = o => [o.x - o.y - o.dy, o.x + o.dx - o.y, (o.x + o.y) / 2 - o.z - o.dz, (o.x + o.dx + o.y + o.dy) / 2 - o.z];
  const B = objs.map(bb);
  const behind = (a, b) => a.x + a.dx <= b.x + 0.01 || a.y + a.dy <= b.y + 0.01 || a.z + a.dz <= b.z + 0.01;
  for (let i = 0; i < objs.length; i++) for (let j = i + 1; j < objs.length; j++) {
    const p = B[i], q = B[j];
    if (p[0] >= q[1] || q[0] >= p[1] || p[2] >= q[3] || q[2] >= p[3]) continue;
    const a = objs[i], b = objs[j], ab = behind(a, b), ba = behind(b, a);
    if (ab && !ba) b.before.push(a); else if (ba && !ab) a.before.push(b);
    else if (a.x + a.y + a.z + (a.dx + a.dy + a.dz) / 2 < b.x + b.y + b.z + (b.dx + b.dy + b.dz) / 2) b.before.push(a); else a.before.push(b);
  }
  const order = [...objs].sort((a, b) => (a.x + a.y + a.z) - (b.x + b.y + b.z));
  const visit = o => { if (o.seen) return; o.seen = 1; o.before.forEach(visit); curZ = o.x + o.y + (o.dx + o.dy) / 2; o.draw(); curZ = -1e9; };
  order.forEach(visit);
  objs = [];
}

// pixel text, rasterised once from a pixel font
const textCache = {};
function textBits(str, size = 8, weight = 400) {
  const key = size + ':' + weight + ':' + str;
  if (textCache[key]) return textCache[key];
  if (str.endsWith('%')) {
    const base = textBits(str.slice(0, -1), size, weight), u = size / 8, pct = ['##..#', '##.#.', '..#..', '.#.##', '#..##'];
    return textCache[key] = { w: base.w + 6 * u, h: base.h, at: (x, y) => x < base.w ? base.at(x, y) : !!(pct[Math.floor((y - size + 5 * u) / u)]?.[Math.floor((x - base.w - u) / u)] === '#') };
  }
  const S = 8, c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true });
  const font = `${weight} ${size * S}px Silkscreen, monospace`;
  g.font = font;
  const w = Math.max(1, Math.round(g.measureText(str).width / S)), h = size + 3;
  c.width = w * S; c.height = h * S;
  g.font = font; g.fillStyle = '#fff'; g.textBaseline = 'alphabetic'; g.fillText(str, 0, size * S);
  const d = g.getImageData(0, 0, c.width, c.height).data;
  return textCache[key] = { w, h, at: (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(((y | 0) * S + S / 2) * c.width + (x | 0) * S + S / 2) * 4 + 3] > 127 };
}
function text(x, y, str, col, { size = 8, weight = 400, k = 1, align = 'left', flag = 3 } = {}) {
  const t = textBits(str, size, weight);
  if (align === 'center') x -= t.w * k / 2; if (align === 'right') x -= t.w * k;
  x |= 0;
  for (let j = 0; j < t.h * k; j++) for (let i = 0; i < t.w * k; i++) if (t.at(i / k | 0, j / k | 0)) put(x + i, y + j, col, flag);
}
// does the string cover this point of a wall face? (u right, v up, anchored top-left)
function ink(str, u, v, left, topv, k = 1, weight = 400) {
  const t = textBits(str, 8, weight), i = Math.floor((u - left) / k), j = Math.floor((topv - v) / k);
  return i >= 0 && j >= 0 && i < t.w && t.at(i, j);
}
function line(x0, y0, x1, y1, col, flag, skip) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0;
  for (let i = 0; i <= n; i++) { if (skip && skip(i)) continue; put(Math.round(x0 + (x1 - x0) * i / (n || 1)), Math.round(y0 + (y1 - y0) * i / (n || 1)), col, flag); }
}
function panel(x, y, w, h, edge) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const border = i === 0 || j === 0 || i === w - 1 || j === h - 1;
    if (border) put(x + i, y + j, edge, 3); else { blend(x + i, y + j, '#05070d', 0.88); em[(y + j) * W + x + i] = 3; }
  }
  for (const [cx, cy] of [[0, 0], [w - 3, 0], [0, h - 3], [w - 3, h - 3]]) for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) put(x + cx + i, y + cy + j, edge, 3);
}

const lights = [];
const light = (sx, sy, r, col, k, flat = 1) => lights.push({ sx, sy, r, c: rgb(col), k, flat });
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

function present(ambient, fx, target) {
  const lm = new Float32Array(W * H * 3);
  for (const L of lights) {
    const ry = L.r * L.flat;
    for (let y = Math.max(0, L.sy - ry | 0); y < Math.min(H, L.sy + ry); y++) for (let x = Math.max(0, L.sx - L.r | 0); x < Math.min(W, L.sx + L.r); x++) {
      const d = Math.hypot((x - L.sx) / L.r, (y - L.sy) / ry); if (d >= 1) continue;
      let f = (1 - d) * (1 - d) * L.k; f = Math.max(0, f + (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) * 0.0022);
      const i = (y * W + x) * 3; lm[i] += f * L.c[0] / 255; lm[i + 1] += f * L.c[1] / 255; lm[i + 2] += f * L.c[2] / 255;
    }
  }
  const low = document.createElement('canvas'); low.width = W; low.height = H;
  const glow = document.createElement('canvas'); glow.width = W; glow.height = H;
  const a = low.getContext('2d'), b = glow.getContext('2d');
  const id = a.createImageData(W, H), gd = b.createImageData(W, H);
  for (let p = 0; p < W * H; p++) {
    const f = em[p];
    const d = Math.hypot((p % W) / W - 0.5, ((p / W | 0) / H - 0.5) * 0.7), vig = f === 3 ? 1 : 1 - Math.max(0, d - 0.28) * 1.15;
    for (let k = 0; k < 3; k++) {
      const v = buf[p * 3 + k], l = lm[p * 3 + k];
      id.data[p * 4 + k] = vig * (f === 1 || f === 3 ? v : f === 2 ? v * (0.82 + ambient[k] * 0.2 + l * 0.55) + l * 8 : v * (ambient[k] + l * 1.5) + l * 13);
      gd.data[p * 4 + k] = f === 1 ? v : 0;
    }
    id.data[p * 4 + 3] = gd.data[p * 4 + 3] = 255;
  }
  a.putImageData(id, 0, 0); b.putImageData(gd, 0, 0);
  const out = target || document.getElementById('out'); out.width = W * SC; out.height = H * SC;
  const g = out.getContext('2d');
  g.imageSmoothingEnabled = false; g.drawImage(low, 0, 0, W * SC, H * SC);
  g.imageSmoothingEnabled = true; g.globalCompositeOperation = 'lighter';
  for (const [blur, alpha] of [[2, 0.5], [7, 0.4], [22, 0.3]]) { g.globalAlpha = alpha; g.filter = `blur(${blur * SC}px)`; g.drawImage(glow, 0, 0, W * SC, H * SC); }
  g.filter = 'none'; g.globalAlpha = 1;
  if (fx) fx(g);
  g.globalCompositeOperation = 'source-over';
}
