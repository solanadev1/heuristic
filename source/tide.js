// HEURISTIC · THE STRANGERS' TIDE (council round 12): the one seam through which visitors can see each other.
// A message is {n: a cleaned name of up to 12 letters, c: a visitor colour number, x, y: a position, e: an emote number 0-6}. Nothing else is ever
// sent: no save data, no shells, no trust, no wallet, no id. There is no free text. Until the owner hosts a relay, the stand-in is a
// BroadcastChannel: two tabs on the same device really do see each other, and nobody else can. To switch a relay on, paste its wss:// address below.
(() => {
  const RELAY_URL = '';   // empty = same-device tabs only; the owner pastes one wss:// address here to reach other devices
  const CHAN = 'heuristic-bay-tide', EMOTES = ['wave', 'light', 'hum', 'sit', 'point', 'goodnight'];   // emote numbers are 1 to 6; 0 is none
  const SEND_EVERY = 250, MAX_PEERS = 12, QUIET_AFTER = 10000, HEAR_EVERY = 200;   // at most four messages a second out; a peer is heard at most five times a second; unheard for ten seconds it is gone
  const cleanName = s => String(s == null ? '' : s).replace(/[^A-Za-z ]/g, '').trim().slice(0, 12) || 'Stranger';
  const int = (v, lo, hi) => typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi ? Math.round(v) : null;
  // clean one incoming message: returns a fresh plain object or null. okColour(c) says whether a colour may be worn by a visitor (never one a resident wears)
  function clean(raw, okColour, okName) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    const c = int(raw.c, 0, 1000), x = int(raw.x, 0, 320), y = int(raw.y, 0, 180), e = int(raw.e == null ? 0 : raw.e, 0, EMOTES.length);
    if (c == null || x == null || y == null || e == null || typeof raw.n !== 'string' || !okColour(c)) return null;
    let n = cleanName(raw.n); if (/echo|simulat|replay|resident/i.test(n) || okName && !okName(n)) n = 'Stranger';   // a stranger cannot borrow an echo's or a resident's name, or pose as a stand-in
    return { n, c, x, y, e };
  }
  function link(okColour, okName, onPeer) {
    const peers = new Map(), gone = [], state = { sent: 0, heard: 0, dropped: 0, transport: 'none', last: 0 };
    let chan = null, ws = null, lastOut = 0;
    const take = (raw, now) => {
      const m = clean(raw, okColour, okName); if (!m) { state.dropped++; return null; }
      const key = m.n + '|' + m.c, p = peers.get(key);
      if (p && now - p.heardAt < HEAR_EVERY) { state.dropped++; return null; }   // rate limit: faster than five a second is ignored
      if (!p && peers.size >= MAX_PEERS) { state.dropped++; return null; }
      if (!p && [...peers.values()].filter(q => q.name === m.n).length >= 2) { state.dropped++; return null; }   // one sender cycling colours cannot fill the bay: at most two strangers share a name
      state.heard++; const was = p ? p.e : 0;
      const q = p || { born: now, key, name: m.n, col: m.c, x: m.x, y: m.y, tx: m.x, ty: m.y, e: 0, emoteAt: 0, seen: now, fresh: true };
      q.tx = m.x; q.ty = m.y; q.e = m.e; q.heardAt = now; q.seen = now; if (m.e && !was && (!p || now - p.emoteAt >= 3000)) { q.emote = m.e; q.emoteAt = now; q.newEmote = true; }
      peers.set(key, q); if (onPeer) onPeer(q); return q;
    };
    try { if (typeof BroadcastChannel === 'function') { chan = new BroadcastChannel(CHAN); chan.onmessage = ev => take(ev.data, performance.now()); state.transport = 'tabs'; } } catch { chan = null; }
    try { if (RELAY_URL && /^wss:\/\//.test(RELAY_URL) && typeof WebSocket === 'function') { ws = new WebSocket(RELAY_URL); ws.onmessage = ev => { let o = null; try { o = JSON.parse(String(ev.data).slice(0, 400)); } catch {} take(o, performance.now()); }; state.transport = chan ? 'tabs+relay' : 'relay'; } } catch { ws = null; }
    return {
      peers, gone, state,
      // send my own message (a cleaned name, a colour, a position, an emote number); at most four a second, and nothing else is ever put in it
      send(me, now = performance.now()) {
        if (now - lastOut < SEND_EVERY) return false;
        const m = { n: cleanName(me.name), c: me.col, x: Math.round(me.x), y: Math.round(me.y), e: me.e || 0 };
        lastOut = now; state.sent++;
        try { if (chan) chan.postMessage(m); } catch {}
        try { if (ws && ws.readyState === 1) ws.send(JSON.stringify(m)); } catch {}
        return true;
      },
      take, sweep(now = performance.now()) { for (const [k, p] of peers) if (now - p.seen > QUIET_AFTER) { gone.push({ x: p.x, y: p.y, col: p.col, at: performance.now() }); peers.delete(k); } },   // someone who left thins to a faint ring for two seconds
      close() { try { chan && chan.close(); } catch {} try { ws && ws.close(); } catch {} },
    };
  }
  const api = { RELAY_URL, EMOTES, clean, cleanName, link, SEND_EVERY, MAX_PEERS };
  if (typeof window !== 'undefined') window.TIDE = api;
  if (typeof module !== 'undefined') module.exports = api;   // the reference relay (relay/relay.js) uses this very cleaner, so client and server cannot drift apart
})();
