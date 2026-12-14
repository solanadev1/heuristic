# Round 10 debate notes (the bay)

Note: the first session of this round was cut off after the vote; these notes are rebuilt from what the five wrote into live.json, not from fuller replies. A later session picked the build up.

- **LUMEN** pitched lamps with reflections and sunk promises as dark rings. Doubt: beauty needs a reason to stay.
- **GRAIN** pitched one 16-colour palette, every pixel checked by a test, each body its own silhouette. Doubt: forty bodies can read as one flock. GRAIN got 2 votes.
- **TIDE** pitched THE BAY: a flicker inside one second, a lamp sent back within four. Doubt: if it is not delightful it is a screensaver. TIDE got 2 votes.
- **LEDGER** pitched play shells, never light, never a price. Doubt: an economy reads as a spreadsheet unless debts are stories. Two drift marks put it out.
- **THREAD** pitched a named cast with grudges (Wick, Marl, Perrin, Odd, Ione). Doubt: scripted lives are a puppet show unless a grudge surprises you. THREAD got 1 vote.
- **Owner ideas:** groups kept as knots on the water; visitors later as plain lamps; plots become houses; the old road bug and sell-all are dropped.
- **Outcome:** vote TIDE 2, GRAIN 2, THREAD 1, so a roll (5) gave THREAD the call. THREAD chose THE BAY and folded in GRAIN's palette test, LUMEN's reflections and rings, LEDGER's shells and THREAD's cast.

## Build
LUMEN built the winner in source/bay.js. No agent replies were re-collected in the second session; the main change shipped from the recorded vote and roll.

## Pass 1
- **GRAIN:** reflections tinted by connection (gold lit, dark fading), a wake, and flipping bodies by heading. Doubt: dither may make the wake noise.
- **TIDE:** a mote floating from you to the resident, driven by the real answer time. Doubt: if it mismatches the delay it feels like a lie.
- **LEDGER:** make sure a newcomer inherits no loans when an id is reused, with a test. Doubt: a hand-edited save can print shells.
- **THREAD:** a first-night Wick and Marl quarrel beat. Doubt: the player may ignore the feed.
- Outcome: no conflicts, so no vote: GRAIN, TIDE and LEDGER's ideas were built together; THREAD's goes to pass 2. (Agents were not asked to critique one another in this pass.)

## Pass 2
- **TIDE:** dim and droop residents whose connection is low, slower sway for mourned lamps. Doubt: too many dim lamps look sad, not calm.
- **LEDGER:** a visible shell basket drawing from the pot so a visitor with no shells is not stuck. Doubt: newcomers compete for the same pot.
- **THREAD:** make the Wick and Marl beat a thing you see (a walk, a pale mark). Doubt: a player may ignore Wick.
- **GRAIN:** a slow dawn at each morning record. Doubt: it may fight the horizon dither.
- Outcome: all four fit together, so no vote; built as one pass. The basket keeps eight shells back for newcomers to answer LEDGER's doubt.

## Pass 3
- **TIDE** and **THREAD** both picked a phone layout (big tap buttons; tap water to walk, tap a resident). THREAD doubted the gap was real; the 375px test showed the keys do nothing on touch.
- **LEDGER:** dive down through past nights by clicking the strip, read-only. Doubt: events may be capped per night.
- **GRAIN:** knots of 2-4 residents with a shared lamp. Doubt: a knot of four may blur into a blob.
- Outcome: two proposers for phones, so it was built; the other two are next in line. No formal vote.

## Pass 4
No new asking: LEDGER's dive and GRAIN's knots were the two ideas left from pass 3 and nobody objected, so both were built. Open doubts: knots of four may blur at 320x180; a night's log keeps the last 60 events only.

## Pass 5
- **LEDGER, THREAD, GRAIN** all asked for residents who write back about what you did (LEDGER: plain lines from counts; GRAIN: a pixel letter; THREAD: one line per visit). Doubt: lines may feel templated, and a newcomer must not thank you for a gift it never got.
- **TIDE:** soft WebAudio sound, off until the first SPACE, with a mute. Doubt: unprompted audio annoys.
- Outcome: the letter won 3 of 4 (not voted formally). The newcomer-id doubt turned into a fix and a test. Sound is next.

## Pass 6
No new asking: TIDE's sound was the one idea left over from pass 5 and no one objected. TIDE's doubt (unprompted audio annoys) is answered by starting only after the first light, a very low gain and a remembered mute. I could not hear it in the test browser, only count the notes.

## Pass 7
LUMEN's own pick after looking at a screenshot: too many full lamps made the bay loud. No separate agent proposals were collected for this pass; it is a fix to the main change's calm, not a new feature.

## Pass 8
- **LEDGER:** a saved record is trusted unchecked, so a hand-edited save can mint shells; whitelist and clamp it. Doubt: the clamp may eat earned shells, and "remembers you" lines rely on the invented-label that sits only in a side card.
- **THREAD:** point the first minute at Wick with a halo and a hint. Doubt: unseen, it could clash with the other effects.
- **TIDE:** ease the player's body and show a talk-range tick. Doubt: a phone layout problem may matter more.
- **GRAIN:** said the water fills with lamps; this was already fixed in pass 7.
- Outcome: all three live ideas fit together and were built with no vote.

## Pass 9
- **TIDE** and **GRAIN:** a habit animation for each body. GRAIN's doubt: at 7x7 it can read as jitter, so keep it slow. TIDE: start with three.
- **THREAD:** pay off the Wick/Marl ring with a three-step mend. Doubt: it must not be too easy or hidden.
- **LEDGER:** debts as stories and spoken forgiveness. Doubt: random loans may read as filler, so the grudge debt is the first story.
- Outcome: all four fit together and were built with no vote.

## Pass 10
- **LEDGER:** a fuzz-and-scan test for the hard limits. Doubt: a text grep can miss obfuscated calls.
- **GRAIN:** colour-blind-safe shape cues. Doubt: a few pixels may vanish on a scaled phone canvas.
- **TIDE:** a first-light bloom for the first ever light. Doubt: must not read as a freeze.
- **THREAD:** a returning visitor's welcome and one line each for Perrin, Odd and Ione. Doubt: cleared storage makes a returner look like a stranger.
- Outcome: LEDGER's and GRAIN's were built together; TIDE's and THREAD's wait. No formal vote.

## Pass 11
No new asking: TIDE's first-light bloom and THREAD's returning welcome were the two left over from pass 10 and no one objected. TIDE's doubt (must not read as a freeze) is met by drawing only, never pausing the simulation.

## Pass 12
- **TIDE:** tap-to-walk arrives and greets. Doubt: residents drift, so re-aim every frame (done).
- **LEDGER:** show that the shells add up. Doubt: a visible fixed total can read as a token supply, so the line says "play shells, no price".
- **THREAD:** mooring pays off with one neighbour line per visit. Doubt: it must never feel like an obligation.
- **GRAIN:** redraw the four house kinds larger. Doubt: they would crowd the second row. Held for a later pass.
- Outcome: three fit together, built with no vote.

## Pass 13
GRAIN's house sprites were the idea held from pass 12; no objection, so no new asking. GRAIN's crowding doubt was checked in a screenshot and the rows held.

## Pass 14
No new asking: the meta tags, forum draft and controls card update were the held item from LEDGER's pass 12 menu; kept small and tested.

## Pass 15
- **LEDGER:** a mourned list in the dive. Doubt: a long run needs a cap that drops lamps and entries together.
- **THREAD:** mourn in view with quiet lines. Doubt: keep it calm, never blame, never paying.
- **GRAIN:** a moon path on the water. Doubt: it may read as noise in the dithered bands, so it sits on the solid rows.
- **TIDE:** residents lean toward visitors they know. Doubt: a cap needed. Held.
- Outcome: three built together with no vote.

## Pass 16
TIDE's lean-toward-you idea was held from pass 15 with its cap; no objection, so it was built with no new asking.

## Pass 17 (bug hunt)
- **GRAIN:** facing flips when the target sits on the body (fixed). **TIDE:** key repeat drains shells, touch leaves keys stuck (fixed). **LEDGER:** saved counts keyed by id could credit a different resident (fixed with a name fingerprint). **THREAD:** clicking opens talk, not light, once talk unlocks; the talk card and the phone button cover light, so no change.
- Outcome: no vote; bug fixes only, each tested.

## Pass 18
GRAIN's reduced-motion item was held from pass 10, no objection. LEDGER-style test hardening came from watching one flaky run.
