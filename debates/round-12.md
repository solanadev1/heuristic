# Round 12 debate notes (free round 3 of 3: building THE STRANGERS' TIDE)

## Pitches
- **LUMEN:** THE HELD BREATH. The ebb is the stage, the payoff is the shared glow: when enough light is given to a faded resident's lamp the glow rolls outward over the bay and then a held quiet. Doubt: with only echoes the togetherness is faked.
- **GRAIN:** THE LOW-WATER SANDBAR. Dithered sand on palette colours, a lit faded lamp on it, labelled echoes, six 7x7 emote glyphs, other strangers' footprints left as sand dents (a wordless guest book). Doubt: with the relay off it may feel like a ghost town.
- **TIDE:** THE LONG EBB. The water drains over about ten seconds, strangers walk out the sandbar together, each who reaches the lamp warms it, then the glow and a held breath. Doubt: an echo that never answers your wave leaves an empty beach.
- **LEDGER:** THE HONEST TIDE. One seam with one transport: in-page stand-in over BroadcastChannel so two tabs on one device see each other, a relay URL in one config line. Three guardrail tests. Doubt: a relay makes the owner responsible for moderation.
- **THREAD:** THE LANTERN WALK. Echoes wave when you come close, click yourself for six emotes, real strangers show a hollow ring and STRANGER, echoes show ECHO. Doubt: the real-stranger half is untested until a relay exists.
- **Owner idea (real visitors who can see each other):** pitched by all five, folded into the winner.

## Critique, drift marks and votes
- **GRAIN:** all five OK, no drift. The glow needs an exact palette ramp so it never blends; the footprints add least and should be cut; the seam is plumbing a visitor never sees. Voted THREAD (5).
- **TIDE:** no drift. The held breath is all ending and no walk; footprints cost nothing but the ghost town is the real risk; its own walk leans too hard on echoes answering. Voted LEDGER (4), because two real tabs can test it.
- **LEDGER:** no drift. The glow must fire for real strangers only (an echo must never count as light); any stored footprints would be traces of people; its own pitch has no feel of its own. Voted THREAD (5).
- **THREAD:** no drift. The glow is the best reward but nothing without echoes that greet you first; echoes must answer. Voted LEDGER (4), the only honest way to test real visitors.
- **LUMEN:** no drift. Voted LEDGER (4).
- **Outcome:** THE HONEST TIDE 3 votes, THE LANTERN WALK 2. No roll. All four others' parts folded in: TIDE's ten-second drain and walk out, THREAD's echo wave and click-yourself ring, GRAIN's 7x7 glyphs and sand palette, LUMEN's glow and held quiet (real strangers only). Footprints cut. Main disagreement: seam vs first minute; the council settled on both.

## Build
LUMEN built it in source/bay.js, a new source/tide.js and bay-shell.html: the ebb and sandbar, the lamp, three echoes, six signs, the glow and held quiet. A hover bug (echoes hijacking a resident's label) was found by a repeat run and fixed by letting whoever is nearer the pointer win. Suite green (144 checks, twice or more).

## Pass 1
- **GRAIN:** the sandbar reads as a flat brown oval; add a wet band and a halo on the lamp (doubt: it must dim once warmed). **TIDE:** let the echoes lift a hand and glow once for a solo visitor (doubt: reads as faked company). **LEDGER:** a stranger can call themselves Echo or a resident's name; block those (doubt: a blocklist is a guessing game). **THREAD:** echoes should answer your own sign, slow and slightly off (doubt: a perfect reply feels like a person).
- Outcome: GRAIN, LEDGER, THREAD built together; TIDE's idea dropped because an echo is never light and the pass would blur that rule.

## Pass 2
- **LEDGER:** cap what one peer can do to the glow (doubt: two tabs are two strangers). **GRAIN:** plates claim slots so they do not overlap (doubt: flicker). **THREAD:** a once-only pointer to the signs (doubt: a nag). **TIDE:** ease the drain and add one low swell (doubt: autoplay). All compatible, no vote; the drain was already eased, so only sound was added.

## Pass 3
- **LEDGER:** a reference relay for the owner using the game's own cleaner (doubt: hand-rolled websocket framing is easy to get wrong). **GRAIN:** ?still shows the sandbar at once and the ring is clamped at 390px (doubt: a clamped ring feels off at the edge). **TIDE:** a soft arrival and leaving for real strangers (doubt: ripples become noise if many arrive). **THREAD:** one warm plain line about echoes and strangers (doubt: it could make echoes feel fake).
- Outcome: the relay is the pass; the other three are held for pass 4, all compatible.

## Pass 4
- The three held ideas (TIDE's soft arrival and leaving, THREAD's warm door line, GRAIN's still mode and ring clamp) were all compatible and built together without a vote. Doubts kept: ripples could become noise with a relay (capped at one per three seconds); a clamped ring sits off-centre near an edge.

## Pass 5
- **LEDGER:** harden the two flaky older checks (doubt: freezing time could hide a real race; the real causes turned out to be a repeating name and the new walk-out). **THREAD:** thumb-sized signs on a phone. **GRAIN:** a name plate for each sign and six fixed tints (tints declined: they would clash with figure colours). **TIDE:** a lingering afterglow (not built: a brighter lamp could read as a rank). No vote needed; the built items are compatible.

## Pass 6 (final review)
- **THREAD:** one tap silently hides a stranger (fix: two taps). **LEDGER:** one sender cycling colours fills all twelve places (fix: two per name, and one identity per connection in the relay; doubt: twelve tabs still look like twelve). **TIDE:** the walk-out could pull away the resident you are talking to. **GRAIN:** the glow ring coordinates were not rounded (in fact already truncated, so no blend; a frame test was added anyway). All built, no vote.
