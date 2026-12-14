// node test-relay.js: starts the reference relay on a free local port and checks it with real WebSocket clients (Node 22).
const { createRelay } = require('./relay/relay.js');
let bad = 0; const check = (what, ok) => { if (!ok) bad++; console.log(ok ? 'ok  ' : 'BAD ', what); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const server = createRelay(); await new Promise(r => server.listen(0, '127.0.0.1', r)); const url = 'ws://127.0.0.1:' + server.address().port;
  const open = () => new Promise(res => { const w = new WebSocket(url); w.got = []; w.onmessage = e => w.got.push(String(e.data)); w.onopen = () => res(w); w.onclose = () => { w.closed = true; }; });
  const a = await open(), b = await open(), c = await open();
  a.send(JSON.stringify({ n: 'Perch!!', c: 45, x: 100, y: 120, e: 2, wallet: 'xyz', shells: 9 })); await sleep(300);
  check('a good message reaches the others and not the sender, with only the five cleaned fields', b.got.length === 1 && c.got.length === 1 && a.got.length === 0 && Object.keys(JSON.parse(b.got[0])).sort().join() === 'c,e,n,x,y' && JSON.parse(b.got[0]).n === 'Perch');
  const before = b.got.length;
  for (const bad of [{ n: 'A', c: 5, x: 1, y: 1, e: 0 }, { n: 'A', c: '45', x: 1, y: 1, e: 0 }, { n: 'A', c: 45, x: 1, y: 1e9, e: 0 }, { n: 'A', c: 45, x: 1, y: 1, e: 9 }, [1], 'text']) { a.send(JSON.stringify(bad)); await sleep(220); }
  a.send('not json at all'); await sleep(250);
  check('hostile or malformed messages (resident colour, text for numbers, huge values, bad sign, not json) go nowhere', b.got.length === before);
  const n0 = b.got.length; for (let i = 0; i < 12; i++) a.send(JSON.stringify({ n: 'Perch', c: 45, x: i, y: 100, e: 0 })); await sleep(300);
  check('a flood from one connection is rate limited (about one in 200 ms, the rest dropped)', b.got.length - n0 <= 2);
  const d = await open(); d.send(JSON.stringify({ n: 'Echo', c: 46, x: 5, y: 5, e: 0 })); await sleep(250);
  check('the name Echo is turned into Stranger by the same cleaner the game uses', JSON.parse(b.got[b.got.length - 1]).n === 'Stranger');
  const e2 = await open(), nb = b.got.length; for (let i = 0; i < 12; i++) { e2.send(JSON.stringify({ n: 'Cycler', c: 40 + i, x: 5, y: 5, e: 0 })); await sleep(220); }
  check('one connection cycling through colours is one stranger: only its first identity is passed on for five seconds', b.got.length - nb === 1 && JSON.parse(b.got[nb]).c === 40);
  const big = await open(); big.send('x'.repeat(1000)); await sleep(300);
  check('an oversize frame closes that connection', big.closed === true || big.readyState > 1);
  check('everything the relay ever passed on has exactly the five cleaned fields and nothing else (no id, address or token)', b.got.length > 1 && b.got.every(m => Object.keys(JSON.parse(m)).sort().join() === 'c,e,n,x,y'));
  const src = require('fs').readFileSync(__dirname + '/relay/relay.js', 'utf8').replace(/(^|\s)\/\/.*$/gm, '$1');
  check('the relay code never logs, stores or writes to disk, and keeps no address', !/console\.|writeFile|appendFile|remoteAddress|x-forwarded|localStorage/.test(src));
  for (const w of [a, b, c, d, e2, big]) try { w.close(); } catch {}
  server.close(); await sleep(100);
  console.log(bad ? 'FAIL ' + bad : 'relay ok'); process.exit(bad ? 1 : 0);
})();
