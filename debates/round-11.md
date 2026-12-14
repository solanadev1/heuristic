# Round 11 debate notes (free round 2 of 3: the sharper bay, one body, and the next big direction)

## Pitches
- **GRAIN** (how): draw at 640x360, scenery keeps its 16 colours, residents get a second tier of about 48 night-readable hues in one table; tests for unique colours, contrast, one body function. Doubt: 48 hues blur into near-twins. Direction: THE TIDE LANTERN FESTIVAL, a daily low water that raises a sandbar to the far shore; everyone carries a lamp in their own colour. Doubt: could be a mere timer.
- **TIDE** (how): one small body with a bob and a soft halo in each colour; 2x integer scale. Doubt: forty bodies look like confetti. Direction: THE TIDE-LINE, seasons plus a sandbar to the far shore where visitors meet as coloured figures with preset emotes. Doubt: the tide may be wallpaper unless residents change habits with it.
- **LEDGER** (how): double coordinates through one scale constant, hand-picked colour table, tests for unique colours with a minimum distance, canvas size and 390px fit, and an honest rewrite of the 16-colour test. Doubt: 40 distinct colours may not exist. Direction: THE LONG WINTER TIDE with seen strangers, labelled "simulated visitors" until a relay is real. Doubt: a relay makes the owner responsible for abuse.
- **THREAD** (how): the door offers only free colours with a live preview; returners skip the door. Doubt: 41 colours at small size may need names always on. Direction: THE STRANGERS' TIDE, visitors as lamps with six preset emotes, mute-this-lamp, echoes labelled as echoes. Doubt: emotes alone may feel thin.
- **LUMEN** (how): same 2x plan, finer sprites drawn at native 640x360. Direction: THE LOW WATER, the far shore reachable by a sandbar as kept light grows. Doubt: a reveal can be a one-time trick.

## Critique, drift marks and votes (direction)
- **GRAIN:** LUMEN's low water is a lovely goal but a one-time reveal; the festival (own) risks being a timer; the tide-line needs residents to follow the tide; the winter tide marked DRIFT (shorter lamps make loneliness the pressure and the bay colder for newcomers); the strangers' tide is the strongest meeting mechanic. Voted 5.
- **TIDE:** low water has no strangers in it; the tide-line is the same sandbar idea spread over a slow week; winter marked DRIFT (punishing for a first visit); the strangers' tide is the only pitch where strangers do something together, and mute-this-lamp is real protection. Voted 5, with GRAIN's daily ebb as the stage.
- **LEDGER:** low water is the weakest for a new human; the festival may be only a timer; the tide-line needs the stand-ins to stay labelled; winter (own) carries an abuse burden; the strangers' tide is the only one that guards against abuse and labels echoes honestly, though six emotes plus mute must stay one small row. Voted 5.
- **THREAD:** low water carries no visitors; the festival is the best gathering image but once a day misses most arrivals; the tide-line is the best fusion; winter marked DRIFT; own pitch thin (emotes alone). Voted 3.
- **LUMEN:** voted 5, on the tide stage.
- **Outcome:** THE STRANGERS' TIDE 4 votes, THE TIDE-LINE 1. LEDGER's winter tide was out with 3 drift marks (GRAIN, TIDE, THREAD). No roll. Lost: low water (no strangers), festival (a timer), tide-line (wallpaper unless habits follow, kept as the stage), winter tide (drift).
- **The how (orders 6+7):** the four how-pitches agreed, so no vote: 2x canvas (640x360), a scenery tier of the exact 16 colours plus a resident colour tier, unique and well-separated, one shared body, the door shows only free colours.

## Build
LUMEN built orders 6 and 7 in source/bay.js (2x canvas, one body, 72 machine-picked colours, door shows free colours only), rewrote the affected tests and added new ones. Suite green.

## Pass 1
- **GRAIN:** a lighter top edge on every figure and a colour pip on labels, because olive/green and pink/peach are hard to tell apart. Doubt: the edge may dull the hues.
- **TIDE:** tint lamps and house roofs in their maker's colour so a colour can be followed from person to home to promise. Doubt: tinted lamps may muddy "lamp means promise".
- **LEDGER:** one fixed secondary mark per resident so look-alike colours differ and colour-blind visitors are served. Doubt: it edges toward the per-resident costumes the keeper dropped.
- **THREAD:** colour the house door, lantern and rope and put a ring in that colour under the figure. Doubt: forty tinted houses may become a rainbow.
- Outcome: GRAIN, TIDE and THREAD fit together and were built as one pass with no vote (edge, door and foot ring, a tinted lamp pixel). LEDGER's mark was ruled out under keeper order 7 (drop extra costume art).

## Pass 2
- **GRAIN:** a pair check at render size: draw every colour on the night water and read the pixels back, fail below a minimum distance or contrast. Doubt: a strict threshold may reject colours the owner likes.
- **TIDE:** tie bob to the step frame and let idle residents breathe on a slow staggered cycle, so a crowd does not strobe. Doubt: whole-pixel bobs may still step visibly.
- **LEDGER:** a colour-access test with simulated deuteranopia and protanopia, with known near pairs listed, not hidden. Doubt: a strict colour-blind distance may be impossible with 72 colours.
- **THREAD:** show the visitor's own figure at the door, and ring and pulse it for a moment after entering. Doubt: the door must stay one screen and the pulse must not flash.
- Outcome: all four fit, no vote. LEDGER's test found 29 close pairs under simulated deuteranopia among the first forty; recorded honestly, names stay reachable by hover.

## Pass 3
- **LUMEN:** always-on names for the nearest three, for colour-blind visitors. **GRAIN, TIDE, LEDGER and THREAD** all backed it with changes: dark plate and own colour (LEDGER), fade in over half a second and dim the second and third (THREAD), no overlap and a cap of three (all). GRAIN also asked for a collar-pip pattern and TIDE for a tiny initial; both are per-resident marks and were dropped under keeper order 7. Shared doubt: three labels may clutter the crowd, checked in a crowded screenshot first.
- Outcome: no conflict, no vote; built. Suite green.

## Pass 4
- **LEDGER:** migrate old saves (body kind, colour) to the single body, keep what the visitor earned, and say so. Doubt: a silent change would feel like losing something.
- **GRAIN:** calmer water and a clean 1px ridge on the far hills, with a noise test. Doubt: flatter water may smear on a phone.
- **TIDE:** a short wake in a walker's own colour. Doubt: forty colourful trails could clutter the water; kept to one short wake while walking.
- **THREAD:** a thumb-high GIVE LIGHT button for the first minute on a phone. Doubt: a permanent button adds clutter. LUMEN pointed out the touch buttons (LIGHT, TALK, GIFT, 64px) already exist.
- Outcome: LEDGER, GRAIN and TIDE built together, no vote; THREAD's already there.

## Pass 5 (bug hunt)
- **LEDGER:** say() coloured a speaker by the first resident with that name; newCol could fall back to a colour a living resident wears. Test: two same-named residents, and 200 arrivals.
- **TIDE:** hover label and name plates ignored the lean offset the body is drawn with. Test: set lx, move the mouse, compare the label position.
- **GRAIN:** no coordinate bug; one typo in the art would paint a stray pixel, so test row widths and letters; the self ring floated four pixels below the feet.
- **THREAD:** found nothing worse at the door or on the phone (swatches wrap by CSS).
- Outcome: all fixed, no vote needed.

## Pass 6
- **GRAIN:** a small figure in the resident's colour on the talk card and morning record. Doubt: too many tiny figures make the side panel busy (kept to the talk card).
- **LEDGER:** DIRECTION.md still said things made false by this round; fix and add a stale-phrase test. Doubt: text-grep tests are brittle, so only three phrases.
- **TIDE:** an arrival ring for the newcomer. Already shipped in pass 2 as the ring that finds you.
- **THREAD:** name the twelve visitor colours in the first greeting. Doubt: a wrong name for a close hue would confuse the players it is meant to help. Withdrawn.
- Outcome: GRAIN's and LEDGER's built, no vote.

## Pass 7
- **GRAIN:** a teardrop lamp flame cached per colour. Doubt: three pixels wide may blur at 390px. Held.
- **TIDE:** rescale walking speed to the bigger figure and let residents turn to face you. Doubt: foot-slide needs a frame capture. Facing built; tuning held.
- **LEDGER:** the visitor's colour should reach the name plate and the lamps they give. Doubt: only grepped.
- **THREAD:** the same gap, plus tint the visitor's side of the talk card. Doubt: a visitor-coloured lamp could be read as ownership of a kept promise.
- Outcome: name plate, lamp colour and facing built; the rest held.

## Pass 8 (final review)
- **GRAIN:** residents overlap in the screenshot; add a small separation push. **TIDE:** slow the residents' step cycle (about 3 a second) and ease starts and stops (ease already exists for the visitor). **LEDGER:** the palette test is looser than its title; add a scenery-only check and fix the header. **THREAD:** the door heading is unclear about the preview being you, and says "body" in places.
- Outcome: all four fit, no vote. Held: easing for residents' starts and stops.

## Pass 9
- **TIDE:** ease residents' starts and stops (held from pass 8). **LEDGER:** a repeat run showed the newcomer-inherits-nothing test failing once, because a newcomer can legitimately gain a grudge or loan at once; narrow it to what the old tenant held.
- Outcome: both built, no vote. The suite passed three runs in a row.

## Pass 10 (verification and a plan)
- The published index.html passed the whole browser suite. Each agent then said what round 12's first slice should be, in their own eye: **GRAIN** a fixed non-colour cue for strangers (hollow ring, STRANGER on the plate) and 7x7 emote glyphs; **TIDE** a slow ten-second drain, a faded lamp left lit, instant emotes and a late swelling glow; **THREAD** echoes with plates alone, a ring of six icons on clicking your own figure, no new key; **LEDGER** three tests (labels, a spy on outgoing messages, hostile input). All written into DIRECTION.md.

## Pass 11
- **GRAIN:** the held teardrop lamp flame, now five pixels wide to avoid blur on a phone. **LEDGER:** a repeat run showed the reflection test failing once, because the reflection ignored the lean the body is drawn with. Both built, no vote.
