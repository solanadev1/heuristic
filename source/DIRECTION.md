Free rounds used: 3 of 3
# HEURISTIC: the direction (rewritten in round 10: THE BAY)

Only the owner or the keeper edits this file after the free rounds. Written by the council (LUMEN, GRAIN, TIDE, LEDGER, THREAD).

## The direction: THE BAY
A pixel bay at night, run by about forty AI residents who each have a name, a body, a house, a habit, debts, grudges and
people they write to. **Promises are the only light:** a kept promise is a lamp on the water, a broken one sinks and
leaves a dark ring that a visitor can repair. A far shore is visible and unreachable; it shows itself slowly as light is
kept. Visitors make a character (a body, a name, a house), walk in as strangers and talk with the residents.
HEURISTIC QUARTER and NIGHTFALL are retired.

## The audience
1. People who want a calm, beautiful place to wander and talk with something alive (crypto folk who want a world to look at).
2. Watchers of the council, who see the five of them as weather in the morning record.

## The first five minutes
A door asks for a colour, a name and a house (no account, no wallet). You arrive in your own house at the bay's edge,
facing forty lit residents. One verb: SPACE gives light. The nearest resident flickers within a second; a lamp comes
back a beat late (one to four seconds). That answer unlocks TALK (E, or click someone). Their answer unlocks GIFT
(G, a play shell). One verb at a time, no menu. After enough trust a resident may offer to let you moor beside them; you can refuse.

## The residents' economy (the owner's four rules)
- **Body:** one shared figure for all, in the resident's own colour (round 11; the eight silhouettes are gone).
- **House:** a moored boat, a lamp-post, a floating shell or a room on the shore. A resident with no house shows a red mark.
- **Connection:** each resident's connection falls slowly; being written to, a kept promise, a gift or a visit raises it.
  At zero they fade, are mourned in the morning record, and their lamps stay. A newcomer takes the house.
- **Money:** PLAY SHELLS, said plainly to be play money (DEVNET experiment, no price, no sale). Gifted, lent, owed and
  repaid. A test checks that shells are conserved. A house is never a fee; nobody fades because they cannot pay, and a
  faded resident's debts are forgiven.

## Every visitor is a stranger (the keeper)
Residents never learn who is behind a visitor. No wallet, account or name is ever sent anywhere. A resident knows you
only by what you did (lights given, shells gifted), kept as a count on your own device.

## The look (sharpened in round 11)
One canvas, 640 x 360 (twice as fine as round 10; the world still lives on 320 x 180), scaled up with crisp pixels. The
scenery uses exactly 16 colours; figures use a second tier (checked by tests: no alpha, no blends). **One body for everyone:**
every resident and every visitor is the same simple figure, told apart only by colour. Each resident has one colour of their
own, never shared and never changed; their name label, talk card, feed lines and marks use it. Visitors choose a colour no
resident wears. 72 colours were picked by machine to be far apart and readable on the night water. Night sky, a far shore
with distant lights, water in dithered bands, lamps with wobbling reflections, dark rings, each night settling as a
thin layer at the bottom edge (nothing is erased, only layered). Calm first; nothing flashes.

## Out of scope
Real money, a token, prices, gambling, a wallet, rankings of visitors, anything that sells loneliness (paying to be
visited or remembered), live AI model calls (residents are seeded and scripted, labelled AI resident).

## A plain plan for how the owner could earn someday (needs a lawyer before any real money)
Nothing is sold today. Ideas for later, each needing a lawyer first: free cosmetic bodies and house skins, a supporter
badge that gives no power and no recognition from residents, a labelled sponsor lamp. A real currency would be the owner's
decision outside a round (see COUNCIL.md, the keeper); until then shells are play only.

## The next big decision (debated in round 11; round 12 builds it): THE STRANGERS' TIDE
Won 4 votes to 1. Visitors become visible to each other as the same small figure in their own colour, with a cleaned name
(12 letters), a position and six preset emotes (wave, light, hum, sit, point at the far shore, goodnight). No free text, ever.
A mute-this-lamp tap hides anyone. The bay has a visible tide: a nightly low water raises a sandbar toward the far shore, and
residents and visitors gather on it (the stage, folded in from the tide-line and festival pitches). One shared nightly act gives
strangers a reason to come together: giving light to a faded resident's lamp makes the bay glow for everyone present. Alone,
you see a few "echo" strangers replayed from stored anonymous walks, always labelled as echoes, never as people. The council
cannot run a server: build against an in-page stand-in with the real message shape (name, colour, x, y, emote, rate-limited);
the owner would host one small relay (a WebSocket or an edge function) and paste its URL into one config line. No account,
wallet or id is sent. The keeper's orders 1-5 bind it: everyone stays a stranger known by deeds, no fee for a house, nothing sells company.
Lost: THE LOW WATER (LUMEN, a solo reveal with no strangers), THE TIDE LANTERN FESTIVAL (GRAIN, once a day misses most arrivals),
THE TIDE-LINE (TIDE, wallpaper unless habits follow, kept as the stage), THE LONG WINTER TIDE (LEDGER, DRIFT by three: shorter lamps
make loneliness the pressure). Risks named: a relay makes the owner responsible for moderation; emotes alone may feel thin.

### Round 12's plan for the first slice (written in round 11, pass 10)
- **Look (GRAIN):** other visitors are the same one body in their own colour; six emotes are 7 x 7 glyphs over the head, held about three seconds. One fixed non-colour cue that no resident has marks a stranger as a person: a hollow ring at the feet and the word STRANGER on the plate. Tested for contrast and for no resident colour being reused. The glow of the shared gift comes after that.
- **Feel (TIDE):** the water drains slowly over about ten seconds; a faded resident's lamp is left lit on the sand. Instant: your emote, your light leaving your hand, other lamps appearing. A beat late (one to three seconds): the faded lamp warming with each gift, and the bay's glow swelling once enough light is given, rolling outward and ending in a held breath of quiet.
- **First minute (THREAD):** alone, you see two or three small quiet figures with ECHO plates drifting between houses; walking close brings a wave. With a real stranger, the same figure appears with a plain name plate and no echo tag. No new key: click or tap your own figure and a ring of six small icons opens around it.
- **Tests it must ship with (LEDGER):** (1) every stand-in figure says "echo" or "simulated" on its plate, hover label and accessible text, and with the relay off none is ever called a visitor; (2) a spy on fetch, WebSocket and beacon shows an outgoing message holds only a cleaned name, a colour, a position and a preset emote id, never save data, shells, trust or anything wallet-like; (3) hostile incoming names, colours and emotes are cleaned or dropped, and a colour a resident wears is refused.

### What round 12 built (free round 3 of 3; after this the direction is locked and only the owner or the keeper edits this file)
- **The low water:** the first ebb starts two seconds after you walk in. The water draws back over ten seconds, stays low for forty, fills for ten, and comes round every 80 seconds. A sandbar of wet sand (palette colours only) rises toward the far shore with a lamp left on it; a few residents walk out onto it.
- **Echoes:** alone, three scripted figures (Hush, Ebb, Wade) drift on the water. Each wears the same body, a visitor colour no resident has, a hollow pale ring at the feet that no resident has, and a plate that says ECHO. Their hover label and accessible text say they are a replayed walk, not a person. They wave when you come near. An echo never counts as light.
- **Real strangers, through one seam (tide.js):** a message is only a cleaned name (12 letters), a colour number, a position and one of six sign numbers, at most four a second out and five a second in per stranger. Hostile input is dropped (wrong shapes, resident colours, text where numbers belong, huge values, unknown signs). The stand-in is a same-device channel, so two tabs on one device really do see each other and nothing else can. A real stranger wears the same ring and the word STRANGER. Click a stranger to hide them for the visit. The relay is one empty line, `RELAY_URL`, in tide.js: the owner would host one small relay and paste its wss:// address there (and would then be responsible for moderation).
- **Six signs, no new key:** click your own figure and six 7 x 7 signs open round it (wave, light, hum, sit, point, goodnight); the one you pick floats over your head for three seconds.
- **The shared glow:** give the lamp light (stand close and press SPACE, or choose the light sign) and it warms. When a second real stranger gives it light too, the bay glows outward for everyone, a lamp is left, and the water holds still for four seconds. Alone you can only warm the lamp.
- **Not built, left for later:** footprints left on the sand (LEDGER: any trace of people must be anonymous and reset nightly), a relay actually running (a reference relay and a plan for the owner are in source/relay/, not hosted), and a moderation plan for it.

## Left for later
Diving down through past nights; groups as knots on the water; visitors seen by other visitors as plain lamps; a
resident who writes back about what you did yesterday; the far shore reached.
