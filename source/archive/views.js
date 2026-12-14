// The three places you can look at. Each is baked once; after that only what moves is drawn,
// on transparent layers that respect the depth of the baked scene.
const Views = (() => {
  // ---------- the companies ----------
  const COMPANY = {
    tether: { name: 'TETHER', mark: 'T', h: 84, deep: '#06231c', coat: '#0d4a3c', mid: '#13705a', hi: '#27a886', trim: '!#2fd6a8', eye: '!#d8fff2', glow: '#2fd6a8', ramp: ['#04231b', '#083a2d', '#0d5a45', '#158062', '#2fb68c', '#8ae8cc'] },
    circle: { name: 'CIRCLE', mark: 'C', h: 92, deep: '#170f33', coat: '#33246b', mid: '#4c38a0', hi: '#7a62d8', trim: '!#a98cff', eye: '!#efe8ff', glow: '#a98cff', ramp: ['#120b2b', '#22184a', '#382774', '#523aa8', '#8466dc', '#c0adff'] },
    coinbase: { name: 'COINBASE', mark: 'CB', h: 84, deep: '#04163d', coat: '#0b2f80', mid: '#1247b8', hi: '#2f6cf0', trim: '!#5c94ff', eye: '!#eef4ff', glow: '#3f7bff', ramp: ['#04102e', '#081f57', '#0e3488', '#1a50c4', '#3f7bff', '#a8c6ff'] },
  };
  Object.assign(TEAM, COMPANY);

  delete SPOT.issuer;
  Object.assign(SPOT, {
    tether: { c: [322, 160], r: 34, keep: [262, 382, 40, 196] },
    circle: { c: [480, 152], r: 34, keep: [420, 540, 30, 188] },
    coinbase: { c: [638, 160], r: 34, keep: [578, 698, 40, 196] },
    ghost: { c: [806, 492], r: 28, keep: [756, 856, 446, 522] },
  });

  // where feet go, in city pixels
  const PLACE = {
    redHQ: [250, 350], blueHQ: [710, 350], tether: [322, 198], circle: [480, 192], coinbase: [638, 198],
    mixer: [480, 362], vault: [480, 490], swap: [316, 466], vpnFree: [644, 466], vpnGhost: [806, 492],
  };
  // what you can click, as [left, top, right, bottom]
  const HIT = {
    red: [40, 180, 340, 385], blue: [620, 180, 920, 385], tether: [270, 30, 375, 205], circle: [430, 20, 530, 195], coinbase: [585, 30, 690, 205],
    vault: [440, 405, 520, 500], mixer: [405, 200, 555, 370], swap: [285, 420, 350, 475], vpnFree: [610, 420, 680, 475], vpnGhost: [770, 445, 845, 500],
  };
  const GEAR = Object.fromEntries(Object.values(CREW).flat().map(([name, , gear]) => [name, gear]));

  const cache = {};
  const figure = (team, pose, gear, sc) => cache[[team, pose, gear, sc]] ||= operator(team, pose, gear, sc);
  const passer = (team, gear) => cache[[team, gear, 'small']] ||= runner(team, gear);
  const clamp01 = v => Math.max(0, Math.min(1, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  // a point a fraction p of the way along a path of floor points
  function along(path, p) {
    const legs = path.slice(1).map((b, i) => Math.hypot(b[0] - path[i][0], b[1] - path[i][1]));
    let left = clamp01(p) * legs.reduce((a, b) => a + b, 0);
    let i = 0;
    while (i < legs.length - 1 && left > legs[i]) left -= legs[i++];
    const [a, b] = [path[i], path[i + 1] || path[i]], t = legs[i] ? Math.min(1, left / legs[i]) : 1;
    return { x: lerp(a[0], b[0], t), y: lerp(a[1], b[1], t), up: b[0] + b[1] < a[0] + a[1] };
  }
  function ring(sx, sy, rx, col) {
    for (let a = 0; a < 6.29; a += 1.4 / rx) put(sx + Math.cos(a) * rx, sy + Math.sin(a) * rx * 0.5, col, 1);
  }
  function chip(sx, sy, str, edge, col = '#ffffff') {
    const w = textBits(str, 8, 700).w + 10, x = Math.round(sx - w / 2);
    panel(x, Math.round(sy), w, 15, edge);
    text(x + 5, Math.round(sy) + 2, str, col, { weight: 700 });
  }

  // ---------- city ----------
  function company(key) {
    const T = TEAM[key], h = T.h, [x, y] = gx(...SPOT[key].c);
    obj(x - 34, y - 34, 0, 68, 68, h + 32, () => {
      const glass = (k) => (u, v) => v > h - 4 ? T.trim : mod(u, 10) < 1 ? shade('#8a92a8', k) : mod(v, 12) < 2 ? shade(T.mid, k) : hash(u / 10 | 0, v / 12 | 0, key.length) > 0.55 ? shade(T.hi, k) : shade('#121a2c', k);
      const front = (u, v) => {
        const d = Math.hypot(u - 30, v - (h - 26));
        if (d >= 18) return glass(1)(u, v);
        if (d > 15) return T.trim;
        return ink(T.mark, u, v, 30 - textBits(T.mark, 8, 700).w, h - 15, 2, 700) ? '!#ffffff' : T.deep;
      };
      box(x - 34, y - 34, 0, 68, 68, 4, '#4a526c');
      box(x - 30, y - 30, 4, 60, 60, h, (u, v) => u < 3 || v < 3 || u > 57 || v > 57 ? T.trim : '#2a3145', front, glass(0.62));
      box(x - 16, y - 16, h + 4, 32, 32, 8, '#39415a', (u, v) => v > 3 && v < 6 ? T.trim : '#2b3144', '#1c2130');
      box(x - 2, y - 2, h + 12, 4, 4, 16, '#c8cede');
      box(x - 3, y - 3, h + 28, 6, 6, 4, T.trim);
    });
    const [sx, sy] = P(x, y, h * 0.7);
    light(sx, sy, 110, T.glow, 0.75);
  }

  function bakeCity(target, names) {
    init(960, 540, 3); OX = 480; OY = -40; lights.length = 0;
    ground();
    blocks();
    street(false);
    hq('red'); hq('blue');
    Object.keys(COMPANY).forEach(company);
    mixer(); vault();
    stall('alley', 'SWAP', '!#ffd95a', '#c4364a');
    stall('honey', 'FREE VPN', '!#7cd0ff', '#3c86c9');
    stall('ghost', 'GHOST VPN', '!#c8a8ff', '#6a4a9a');
    flush();
    for (let i = -1; i < 9; i++) { light(70 + hash(i, 95) * 280, hash(i, 96) * H, 150, '#ff2a48', 0.3, 0.7); light(610 + hash(i, 97) * 300, hash(i, 98) * H, 150, '#2a78ff', 0.3, 0.7); }
    for (const [key, T] of Object.entries(COMPANY)) plate(PLACE[key][0], PLACE[key][1] + 6, names[key] || T.name, T.glow);
    plate(480, 368, 'THE MIXER', '#b8a8ff');
    plate(190, 158, 'RED TEAM HQ  >', TEAM.red.glow);
    plate(770, 158, 'BLUE TEAM HQ  >', TEAM.blue.glow);
    present([0.72, 0.72, 0.9], null, target);
  }

  function traffic(t) {
    for (let n = 0; n < 70; n++) {
      const alongX = n % 2 === 0, k = (hash(n, 182) * 14 | 0) - 2, forward = hash(n, 184) > 0.5;
      const lane = k * PITCH + (forward ? 4 : 14), run = mod(hash(n, 183) * 1500 + t * (forward ? 1 : -1) * (30 + hash(n, 185) * 45), 1500) - 300;
      const x = alongX ? run : lane, y = alongX ? lane : run;
      const [sx, sy] = P(x, y, 0);
      if (sx < -20 || sx > W + 20 || sy < 0 || sy > H + 20) continue;
      if (Object.values(SPOT).some(s => Math.hypot(sx - s.c[0], (sy - s.c[1]) * 2) < s.r * 2 + 16)) continue;
      const w = alongX ? 15 : 8, d = alongX ? 8 : 15, paint = ['#59617c', '#6a2a3a', '#2a4a6a', '#3a3f52'][n % 4];
      over.z = x + y + 12;
      box(x, y, 0, w, d, 5, paint);
      box(x + 3, y + 1, 5, w - 7, d - 3, 3, '#2a3044', '#8ab0d0', '#4a6a8a');
      const [hx, hy] = alongX ? [forward ? w : 0, d / 2] : [w / 2, forward ? d : 0];
      const [lx, ly] = P(x + hx, y + hy, 3);
      put(lx, ly, '!#fff0c0'); put(lx + 1, ly, '!#fff0c0');
    }
  }

  function pool(t, x, y, z, radius, height, count, speed) {
    over.z = z;
    for (let n = 0; n < count; n++) {
      const k = (hash(n, 5) + t * speed * 0.04) % 1, a = n * 2.399 + k * 15 - t * speed, r = 5 + k * k * radius + 7 * k + hash(n, 7) * 6;
      const [sx, sy] = P(x + Math.cos(a) * r, y + Math.sin(a) * r, 3 + k * height);
      const col = hash(n, 9) > 0.8 ? '!#ffd95a' : hash(n, 9) > 0.72 ? '!#ffffff' : '!#9d98c8';
      put(sx, sy, col); put(sx + 1, sy, col);
    }
  }

  // money in flight: an arc that grows from one place to another
  function flight(flow, t) {
    const a = PLACE[flow.from], b = PLACE[flow.to];
    const p = clamp01((t - flow.t0) / flow.seconds), col = TEAM[flow.team].trim;
    const from = [a[0], a[1] - 34], to = [b[0], b[1] - 34], mid = [(a[0] + b[0]) / 2, Math.min(from[1], to[1]) - 70];
    const at = q => [0, 1].map(i => (1 - q) ** 2 * from[i] + 2 * q * (1 - q) * mid[i] + q * q * to[i]);
    for (let i = 0; i <= 420 * p; i++) {
      const q = i / 420, [x, y] = at(q);
      if (mod(q * 60 - t * 8, 3) < 2) { put(x, y, col, 1); put(x, y + 1, col, 1); }
    }
    const [x, y] = at(p);
    for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) if (i * i + j * j < 17) put(x + i, y + j, i * i + j * j < 6 ? '!#fff6c8' : '!#ffc83c');
    chip(x, y - 24, Sim.money(flow.amount), col, '#ffd95a');
  }

  function city(w, t) {
    const job = w.job;
    traffic(t);

    const [mx, my] = gx(...SPOT.mixer.c), mixing = job.bags.some(b => b.state === 'mixing');
    pool(t, mx, my, mx + my + 1, 48, 92, mixing ? 500 : 130, mixing ? 4 : 1.2);

    // employees going about their day
    for (const key of Object.keys(COMPANY)) {
      const [cx, cy] = SPOT[key].c;
      for (let n = 0; n < 3; n++) {
        const sway = Math.sin(t * (0.22 + n * 0.07) + n * 2.1 + cx), sx = cx + sway * 62, sy = cy + 46 - Math.abs(sway) * 22 + n * 4;
        const [x, y] = gx(sx, sy);
        over.z = x + y;
        stamp(passer(key, n ? [] : ['phone']), sx, sy + (Math.sin(t * 9 + n) > 0 ? 1 : 0));
      }
    }

    over.z = 1e9;
    if (job.alerted && w.phase !== 'DEBRIEF') for (let n = 0; n < 3; n++) {
      const k = (t * 0.8 + n / 3) % 1;
      ring(PLACE.vault[0], PLACE.vault[1] - 30, 20 + k * 60, shade('!#ff3b4f', 1 - k * 0.6));
    }
    if (job.line.state === 'FROZEN' && w.phase !== 'DEBRIEF') {
      const [x, y] = SPOT[job.line.desk].c;
      for (const r of [56, 60, 72]) ring(x, y + 8, r + Math.sin(t * 4) * 3, '!#8ff4ff');
    }

    for (const r of w.runners) {
      const a = gx(...PLACE[r.from]), b = gx(...PLACE[r.to]);
      const { x, y, up } = along([a, [b[0], a[1]], b], (w.t - r.t0) / r.seconds);
      const [sx, sy] = P(x, y, 0);
      over.z = x + y + 6;
      for (let j = -4; j <= 4; j++) for (let i = -12; i <= 12; i++) if ((i / 12) ** 2 + (j / 4) ** 2 < 1) blend(sx + i, sy + j, '#000000', 0.5);
      ring(sx, sy, 14, TEAM[r.team].trim);
      const body = figure(r.team, up ? 'back' : 'stand', r.carry ? ['bag'] : GEAR[r.who], 0.62);
      const top = sy + 3 - body.h - (Math.abs(Math.sin(t * 10)) * 3 | 0);
      stamp(body, sx, top + body.h);
      over.z = 1e9;
      chip(sx, top - 16, r.who, TEAM[r.team].glow);
    }

    over.z = 1e9;
    for (const f of w.flows) flight(f, w.t);

    for (const [key, desk] of Object.entries(w.desks)) {
      const [x, y] = SPOT[key].c, top = Math.max(4, y - TEAM[key].h - 62), label = `${desk.who} IS REVIEWING`;
      const width = textBits(label, 8, 700).w + 18, left = Math.round(x - width / 2);
      panel(left, top, width, 27, TEAM[key].glow);
      text(x, top + 4, label, '#ffffff', { weight: 700, align: 'center' });
      for (let i = 0; i < width - 12; i++) for (let j = 0; j < 4; j++) put(left + 6 + i, top + 18 + j, i < (width - 12) * clamp01((w.t - desk.t0) / desk.seconds) ? TEAM[key].trim : '#2a3044', 3);
    }

    if (job.bait) {
      const [bx, by] = PLACE[job.bait === 'free' ? 'vpnFree' : 'vpnGhost'];
      if (job.baited) { if (Math.sin(t * 8) > -0.3) chip(bx, by - 74, 'TRAP SPRUNG!', '#ffd95a', '#ffd95a'); }
      else chip(bx, by - 74 + Math.round(Math.sin(t * 2) * 2), 'HONEYPOT', TEAM.blue.glow, '#9ad4ff');
    }

    chip(PLACE.vault[0], PLACE.vault[1] + 14, `VAULT ${Sim.money(w.chain.balance('VAULT', job.token))}`, '#ffd95a', '#ffd95a');
  }

  // ---------- war rooms ----------
  const CORNERS = [[200, 200], [345, 200], [345, 345], [200, 345]];
  // does the straight walk from a to b cut through the planning table?
  const blocked = (a, b) => {
    for (let i = 1; i < 20; i++) {
      const x = lerp(a[0], b[0], i / 20), y = lerp(a[1], b[1], i / 20);
      if (x > 210 && x < 330 && y > 210 && y < 330) return true;
    }
    return false;
  };
  const route_ = (a, b) => {
    const length = path => path.reduce((sum, p, i) => sum + (i ? Math.hypot(p[0] - path[i - 1][0], p[1] - path[i - 1][1]) : 0), 0);
    const open = path => path.every((p, i) => !i || !blocked(path[i - 1], p));
    const paths = [[a, b], ...CORNERS.map(c => [a, c, b]), ...CORNERS.flatMap(c => CORNERS.map(d => [a, c, d, b]))];
    return paths.filter(open).sort((p, q) => length(p) - length(q))[0] || [a, b];
  };

  function stance(w, agent) {
    const spot = place => SPOTS[agent.team][place === 'home' ? agent.name : place];
    const p = clamp01((w.t - agent.since) / 2.5);
    const { x, y, up } = along(route_(spot(agent.from), spot(agent.place)), p);
    const platform = agent.place === 'phone' && p === 1 ? 6 : 0;
    return { agent, x, y, walking: p < 1, pose: p < 1 && up ? 'back' : 'stand', z: platform };
  }

  function room(team) {
    return (w, t) => {
      const T = TEAM[team], job = w.job;
      if (team === 'red') pool(t, 430, 130, 561, 34, 116, job.bags.some(b => b.state === 'mixing') ? 340 : 90, job.bags.some(b => b.state === 'mixing') ? 4 : 1);

      over.z = 541; // sparks off the planning table
      for (let n = 0; n < 46; n++) {
        const [sx, sy] = P(228 + hash(n, 14) * 84, 228 + hash(n, 16) * 84, 24 + (t * 16 + hash(n, 18) * 44) % 44);
        put(sx, sy, T.trim); put(sx, sy - 1, T.trim);
      }

      const crew = Object.values(w.crew).filter(a => a.team === team && !a.away).map(a => stance(w, a)).sort((a, b) => a.x + a.y - b.x - b.y);
      crew.forEach((s, n) => {
        const [sx, sy] = P(s.x, s.y, s.z);
        const lift = s.walking ? Math.abs(Math.sin(t * 10)) * 4 | 0 : Math.sin(t * 2.4 + n * 2) > 0.3 ? 1 : 0;
        over.z = s.x + s.y;
        for (let j = -7; j <= 7; j++) for (let i = -21; i <= 21; i++) if ((i / 21) ** 2 + (j / 7) ** 2 < 1) blend(sx + i, sy + j, '#000000', 0.5);
        ring(sx, sy, 24, T.trim);
        stamp(figure(team, s.pose, GEAR[s.agent.name], 1.25), sx, sy + 4 - lift);
      });

      over.z = 1e9;
      for (const s of crew) {
        const [sx, sy] = P(s.x, s.y, s.z);
        chip(sx, sy + 14, s.agent.name, T.glow);
        if (s.agent.say && w.t < s.agent.say.until) bubble(s.x, s.y, s.z + 74, s.agent.say.text, team);
      }
      if (team === 'blue' && w.crew.DIAL.place === 'phone') {
        const [sx, sy] = P(460, 152, 36);
        for (let n = 0; n < 3; n++) { const k = (t * 1.4 + n / 3) % 1; ring(sx, sy, 6 + k * 40, shade('!#ff6a6a', 1 - k * 0.6)); }
      }
    };
  }

  // ---------- scenes ----------
  const enter = s => { ({ W, H, SC, OX, OY } = s); };

  // a transparent pair of canvases: the pixels, and the light they give off
  function layer(s) {
    const [paint, halo] = ['pix', 'halo'].map(name => {
      const c = Object.assign(document.createElement('canvas'), { width: s.W, height: s.H, className: name });
      s.root.append(c);
      return c.getContext('2d');
    });
    const rgba = new ImageData(s.W, s.H), glow = new ImageData(s.W, s.H);
    return (z, draw) => {
      rgba.data.fill(0); glow.data.fill(0);
      over = { rgba: rgba.data, glow: glow.data, depth: s.depth, z };
      draw();
      over = null;
      paint.putImageData(rgba, 0, 0); halo.putImageData(glow, 0, 0);
    };
  }

  function rain(s) {
    const c = Object.assign(document.createElement('canvas'), { width: s.W, height: s.H, className: 'rain' });
    s.root.append(c);
    const g = c.getContext('2d');
    return t => {
      g.clearRect(0, 0, c.width, c.height);
      g.strokeStyle = 'rgba(150,180,255,0.13)'; g.lineWidth = 0.7; g.beginPath();
      for (let i = 0; i < 420; i++) {
        const l = 8 + hash(i, 93) * 16, y = mod(hash(i, 92) * c.height + t * (260 + l * 8), c.height + l) - l;
        const x = mod(hash(i, 91) * c.width - y * 0.28, c.width);
        g.moveTo(x, y); g.lineTo(x - l * 0.28, y + l);
      }
      g.stroke();
    };
  }

  function scene(name, stage, bake) {
    const root = Object.assign(document.createElement('div'), { className: 'scene' });
    const back = document.createElement('canvas');
    root.append(back);
    stage.append(root);
    bake(back);
    const s = { name, root, W, H, SC, OX, OY, depth };
    root.style.setProperty('--ratio', W / H);
    return s;
  }

  // bake everything; `progress` is awaited before each slow step so the page can repaint
  async function build(stage, progress, names = {}, trap = true) {
    const scenes = {};
    await progress('raising the city', 0);
    const c = scenes.city = scene('city', stage, target => bakeCity(target, names));
    const cityLayer = layer(c), weather = rain(c);
    c.draw = (w, t) => { cityLayer(0, () => city(w, t)); weather(t); };

    for (const [n, team] of ['red', 'blue'].entries()) {
      await progress(`furnishing the ${team} war room`, (n + 1) / 3);
      const s = scenes[team] = scene(team, stage, target => drawRoom(team, { live: true, trap, target }));
      const walls = layer(s), crew = layer(s), draw = room(team);
      let next = 0;
      s.draw = (w, t) => {
        if (t >= next) { walls(-1e8, () => paintScreens(team, w.view())); next = t + 0.25; }
        crew(0, () => draw(w, t));
      };
    }
    return scenes;
  }

  return { build, enter, HIT };
})();
