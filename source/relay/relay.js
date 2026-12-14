// HEURISTIC · a reference relay for THE STRANGERS' TIDE. NOT RUNNING ANYWHERE: the council cannot host it. See RELAY.md.
// No dependencies. It holds nothing, stores nothing, logs nothing, and knows no id, no address and no account: it takes a message,
// cleans it with the very same cleaner the game uses (../tide.js), and hands it to everyone else connected. Nothing about a person is kept.
const http = require('http'), crypto = require('crypto');
const TIDE = require('../tide.js');
const MAX_FRAME = 400, MAX_CLIENTS = 200, EVERY_MS = 200;   // a frame over 400 bytes closes the connection; at most five messages a second are taken from one connection
const visitorColour = c => c >= 40 && c < 52;   // the relay knows only the visitor colour range; the game refuses resident colours on its own side as well
function frame(text) { const b = Buffer.from(text); return Buffer.concat([Buffer.from([0x81, b.length]), b]); }   // an unmasked text frame; b.length < 126 always (messages are tiny)
function createRelay() {
  const clients = new Set();
  const server = http.createServer((req, res) => { res.writeHead(426, { 'Content-Type': 'text/plain' }); res.end('a relay for the strangers tide: open a websocket'); });
  server.on('upgrade', (req, socket) => {
    const key = req.headers['sec-websocket-key'];
    if (!key || clients.size >= MAX_CLIENTS) { socket.destroy(); return; }
    socket.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + crypto.createHash('sha1').update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64') + '\r\n\r\n');
    const me = { socket, last: 0 }; clients.add(me); let buf = Buffer.alloc(0);
    const close = code => { try { socket.end(Buffer.from([0x88, 2, code >> 8, code & 255])); } catch {} clients.delete(me); socket.destroy(); };
    socket.on('data', d => {
      buf = Buffer.concat([buf, d]); if (buf.length > 2 * (MAX_FRAME + 14)) return close(1009);
      while (buf.length >= 2) {
        const op = buf[0] & 15, masked = !!(buf[1] & 128); let len = buf[1] & 127, off = 2;
        if (len >= 126 || len > MAX_FRAME) return close(1009);   // too big
        if (!masked) return close(1002);   // a browser always masks
        if (buf.length < off + 4 + len) return;
        const mask = buf.slice(off, off + 4), body = Buffer.from(buf.slice(off + 4, off + 4 + len)); buf = buf.slice(off + 4 + len);
        for (let i = 0; i < body.length; i++) body[i] ^= mask[i & 3];
        if (op === 8) return close(1000);
        if (op === 9) { try { socket.write(Buffer.concat([Buffer.from([0x8a, body.length]), body])); } catch {} continue; }
        if (op !== 1) continue;
        const now = Date.now(); if (now - me.last < EVERY_MS) continue; me.last = now;   // faster than five a second is dropped, not queued
        let o = null; try { o = JSON.parse(body.toString('utf8')); } catch {}
        const m = TIDE.clean(o, visitorColour); if (!m) continue;
        const who = m.n + '|' + m.c; if (me.who && me.who !== who && now - me.whoAt < 5000) continue; if (me.who !== who) { me.who = who; me.whoAt = now; }   // one connection is one stranger: it cannot change its name or colour more than once in five seconds (kept in memory only, never sent on)
        const out = frame(JSON.stringify(m));   // only the five cleaned fields, nothing the sender added
        for (const c of clients) if (c !== me) try { c.socket.write(out); } catch {}
      }
    });
    socket.on('close', () => clients.delete(me)); socket.on('error', () => { clients.delete(me); });
  });
  return server;
}
module.exports = { createRelay, MAX_FRAME, EVERY_MS };
if (require.main === module) { const port = +process.env.PORT || 8787, host = process.env.HOST || '127.0.0.1'; createRelay().listen(port, host); }   // add TLS in front (see RELAY.md): the game only accepts wss://
