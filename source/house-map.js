// The house the keeper built for the five: rooms, walls, doors, furniture, the spots they like, and paths.
// Tile map only. house.js draws it; test-house.js checks every room can be reached from every desk.
(function (root) {
  const W = 28, H = 20;
  const FIVE = ['LUMEN', 'GRAIN', 'TIDE', 'LEDGER', 'THREAD'];
  const ROOMS = [
    { id: 'hall', name: 'the hall', x: 0, y: 0, w: 18, h: 14, floor: '#0d0f18', alt: '#10121c' },
    { id: 'bunk', name: 'the bunk room', x: 18, y: 0, w: 10, h: 8, floor: '#110e18', alt: '#14111d' },
    { id: 'kitchen', name: 'the kitchen', x: 18, y: 8, w: 10, h: 6, floor: '#0e1215', alt: '#11161a' },
    { id: 'wash', name: 'the washroom', x: 0, y: 14, w: 8, h: 6, floor: '#0c1217', alt: '#0f161c' },
    { id: 'lounge', name: 'the lounge', x: 8, y: 14, w: 10, h: 6, floor: '#120d16', alt: '#16101b' },
  ];
  // open edges between two rooms: [x1, y1, x2, y2]
  const DOORS = [
    [17, 3, 18, 3], [17, 4, 18, 4],       // hall - bunk room
    [17, 10, 18, 10], [17, 11, 18, 11],   // hall - kitchen
    [22, 7, 22, 8], [23, 7, 23, 8],       // bunk room - kitchen
    [3, 13, 3, 14], [4, 13, 4, 14],       // hall - washroom
    [12, 13, 12, 14], [13, 13, 13, 14],   // hall - lounge
  ];
  const ROOM_AT = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) ROOM_AT[y * W + x] = (ROOMS.find(r => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) || {}).id;
  const roomAt = (x, y) => (x >= 0 && y >= 0 && x < W && y < H) ? ROOM_AT[y * W + x] : undefined;
  const doorKey = (a, b, c, d) => (a + b * W < c + d * W) ? `${a},${b},${c},${d}` : `${c},${d},${a},${b}`;
  const DOOR = new Set(DOORS.map(d => doorKey(...d)));
  const isDoor = (a, b, c, d) => DOOR.has(doorKey(a, b, c, d));

  // furniture: x, y, w (along x), d (along y), h (height in tiles). block: nobody walks there. seat: walk there only to sit.
  const F = [];
  const put = (kind, x, y, w, d, h, more = {}) => { const f = { kind, x, y, w, d, h, block: true, ...more }; F.push(f); return f; };
  const seat = (kind, x, y, more = {}) => put(kind, x, y, 1, 1, 0.45, { block: false, seat: true, ...more });

  // the hall: one long bench of five workstations under the panels, and a council table in the middle
  const DESKS = { LUMEN: [1, 2], GRAIN: [4, 2], TIDE: [7, 2], LEDGER: [10, 2], THREAD: [13, 2] };
  put('rug', 1, 3, 15, 2, 0, { block: false, flat: true, color: '#171427' });
  put('rug', 5, 6, 7, 6, 0, { block: false, flat: true, color: '#1e1530', round: true });
  for (const who of FIVE) {
    const [x, y] = DESKS[who];
    put('desk', x, y, 3, 1, 0.75, { owner: who });
    seat('chair', x + 1, y + 1, { owner: who, face: 'n' });
  }
  put('council', 7, 8, 3, 2, 0.72);
  const COUNCIL_SEATS = [[8, 7, 's'], [6, 8, 'e'], [10, 9, 'w'], [7, 10, 'n'], [9, 10, 'n']];
  for (const [x, y, face] of COUNCIL_SEATS) seat('stool', x, y, { face, council: true });
  put('plant', 0, 0, 1, 1, 1.1, { big: true });
  put('plant', 16, 0, 1, 1, 1.1, { big: true });
  put('shelf', 0, 6, 1, 3, 1.7);
  put('cooler', 0, 11, 1, 1, 1.2);
  put('lamp', 15, 7, 1, 1, 1.6, { tall: true });
  put('lamp', 2, 7, 1, 1, 1.6, { tall: true });
  put('plant', 17, 13, 1, 1, 1.0, { big: true });
  put('plant', 0, 13, 1, 1, 0.9);
  // the bunk room: three bunk beds against the back wall, lockers on the side
  const BUNKS = { LUMEN: [19, 'low'], GRAIN: [19, 'top'], TIDE: [22, 'low'], LEDGER: [22, 'top'], THREAD: [25, 'low'] };
  for (const x of [19, 22, 25]) put('bunk', x, 0, 1, 2, 1.7, { owners: FIVE.filter(w => BUNKS[w][0] === x) });
  put('stand', 20, 0, 1, 1, 0.55, { lamp: true });
  put('stand', 23, 0, 1, 1, 0.55, { lamp: true });
  put('locker', 27, 1, 1, 3, 1.8);
  put('rug', 20, 3, 6, 3, 0, { block: false, flat: true, color: '#2a1838' });
  // the kitchen: fridge, counter with a stove and a sink, a table with four stools
  put('fridge', 27, 8, 1, 1, 2.0);
  put('counter', 27, 9, 1, 4, 0.9, { stove: 10, sink: 12 });
  put('table', 21, 10, 2, 2, 0.75, { kettle: true });
  for (const [x, y] of [[20, 10], [20, 11], [23, 10], [23, 11]]) seat('stool', x, y, { face: x < 21 ? 'e' : 'w' });
  put('plant', 18, 13, 1, 1, 0.9);
  put('rug', 19, 9, 6, 4, 0, { block: false, flat: true, color: '#1a1f26' });
  // the washroom
  put('sink', 0, 15, 1, 1, 0.9, { mirror: true });
  put('toilet', 0, 18, 1, 1, 0.5);
  put('tub', 5, 18, 3, 2, 0.6);
  put('plant', 7, 14, 1, 1, 0.8);
  put('rug', 2, 15, 3, 2, 0, { block: false, flat: true, color: '#12303a' });
  // the lounge: a long sofa facing the room, a low table, an armchair, records
  for (let x = 10; x <= 13; x++) seat('sofa', x, 15, { face: 's', end: x === 10 ? 'l' : x === 13 ? 'r' : '' });
  put('lowtable', 11, 17, 2, 1, 0.4);
  seat('armchair', 15, 17, { face: 's' });
  put('shelf', 17, 15, 1, 3, 1.4, { records: true });
  put('plant', 8, 19, 1, 1, 1.1, { big: true });
  put('rug', 9, 16, 6, 3, 0, { block: false, flat: true, color: '#1d1430' });

  const CELL = [];
  for (const f of F) for (let j = 0; j < f.d; j++) for (let i = 0; i < f.w; i++) {
    const k = (f.y + j) * W + f.x + i;
    if (f.block) CELL[k] = 'block'; else if (f.seat) CELL[k] = 'seat';
  }
  const free = (x, y) => roomAt(x, y) !== undefined && !CELL[y * W + x];
  const step = (ax, ay, bx, by) => {
    const ra = roomAt(ax, ay), rb = roomAt(bx, by);
    if (rb === undefined) return false;
    return ra === rb || isDoor(ax, ay, bx, by);
  };
  // breadth-first path on the 4-neighbour grid; the goal may be a seat
  function path(from, to) {
    const [sx, sy] = from, [tx, ty] = to, goal = ty * W + tx;
    if (sx === tx && sy === ty) return [];
    const prev = new Map([[sy * W + sx, -1]]), q = [sy * W + sx];
    while (q.length) {
      const k = q.shift(), x = k % W, y = (k - x) / W;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy, n = ny * W + nx;
        if (prev.has(n) || !step(x, y, nx, ny)) continue;
        if (n !== goal && !free(nx, ny)) continue;
        prev.set(n, k);
        if (n === goal) {
          const out = [];
          for (let c = n; c !== sy * W + sx; c = prev.get(c)) out.unshift([c % W, (c - c % W) / W]);
          return out;
        }
        q.push(n);
      }
    }
    return null;
  }

  // places they go
  const SPOTS = {
    desk: Object.fromEntries(FIVE.map(w => [w, [DESKS[w][0] + 1, DESKS[w][1] + 1]])),
    bunk: Object.fromEntries(FIVE.map(w => [w, [BUNKS[w][0], 2]])),
    kitchen: [[20, 10], [20, 11], [23, 10], [23, 11], [26, 10], [26, 12], [25, 9]],
    lounge: [[10, 15], [11, 15], [12, 15], [13, 15], [15, 17], [14, 18], [9, 17]],
    wash: [[1, 15], [3, 17], [4, 16]],
    hall: [],
    council: COUNCIL_SEATS.map(([x, y]) => [x, y]),
  };
  for (let y = 0; y < 14; y++) for (let x = 0; x < 18; x++) if (free(x, y)) SPOTS.hall.push([x, y]);
  const seatAt = (x, y) => F.find(f => f.seat && f.x === x && f.y === y);

  root.HOUSE = { W, H, FIVE, ROOMS, DOORS, F, DESKS, BUNKS, SPOTS, roomAt, isDoor, free, step, path, seatAt };
})(typeof window !== 'undefined' ? window : globalThis);
