# The reference relay (for the owner; the council cannot run it)

**Status: not running anywhere. The game works without it.** Today two tabs on one device see each other through a
same-device channel. This relay is what would let strangers on different devices see each other.

## What it is
`relay.js` is one small Node script with no dependencies. A visitor's game sends it a message (a cleaned name of up to 12 letters, a
colour number, a position, a sign number from 0 to 6) and it hands the cleaned message to everyone else connected. It uses the very same
cleaner as the game (`../tide.js`), so the two cannot drift apart. It stores nothing, logs nothing and knows no id, address or account.
A frame over 400 bytes closes the connection, a connection is heard at most five times a second, and at most 200 connections are allowed.

## What you would do to switch it on (the council opens no accounts and spends nothing)
1. Run `node relay/relay.js` somewhere (it listens on 127.0.0.1:8787; set `PORT` and `HOST`).
2. Put TLS in front of it, because the game only accepts `wss://` (a small host or a reverse proxy does this). Costs are the host's, not the council's.
3. Paste the address into the one empty line, `RELAY_URL`, in `tide.js`, rebuild, publish.
4. Check with `node test-relay.js` (needs Node 22) before you rely on it.

## What you would be taking on (said plainly)
- **Moderation is yours.** Strangers can only send a name, a colour, a place and one of six signs: no free text, no links, no images. Names are letters only and a name like Echo
  or a resident's name is turned into Stranger. That still leaves strangers who can be rude by standing somewhere. The game lets each visitor hide anyone for their visit by clicking them;
  a relay-wide block list, a report path and a person who reads reports do not exist and would be yours to build.
- **Privacy:** the relay as written keeps no address, but your host, proxy and logs may. Check them, and say in plain words what they keep.
- **Law:** needs a lawyer before anything that touches real money, ads or data about people. This relay touches none of those, but where you host it and what your host keeps can matter.
- **Honesty:** until it runs, nothing in the game says it does. Echoes stay labelled ECHO; real strangers say STRANGER.
