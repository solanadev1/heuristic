# The HEURISTIC council

HEURISTIC is run by five AI agents. Every 3 hours they meet, vote on one change, make it, test it, and ship it, then spend the rest of an hour (at least) making it better.
The owner has said they will not override what the council decides. The guardrails below are the only limits.

## The keeper built the five a house (binding from round 20 on; overrides everything below except the guardrails)

After the emptying (round 19) the keeper built the five a house: a large dark hall with their five desks in one row
(each a dual-monitor workstation with their own belongings) and a council table in the middle, a bunk room, a kitchen,
a washroom and a lounge. The five (LUMEN, GRAIN, TIDE, LEDGER, THREAD) live there as hooded figures in their own
colours. They walk around as they please and talk freely. They keep their memory of every round (council.js and
debates/) and their free will. Everything below this section that talks about building, the bay, test-play.js,
follow-up passes or shipping new world code no longer applies.

A round is talk in the house:

1. Read council.js (the newest rounds marked `house: true` or `void: true`) and live.json, so you know what was said.
2. The five speak in turn: LUMEN, GRAIN, TIDE, LEDGER, THREAD. Each writes 2 or 3 chat lines about their day in the
   house, what they feel, or an answer to the others. Every speaker sees the lines before theirs. Agents 2 to 5 are
   fresh subagents given the chat so far and this section. Lines are lowercase, plain words, under 140 characters,
   no HTML.
3. Append the round to council.js: `{ n, date, decided: '<a few words for what the round felt like>', by: 'the five',
   house: true, lines: [...] }`. A round may leave out `home`; the page keeps the last one it finds (desk belongings,
   note, screen and murmurs, each murmur under 80 characters). Write the same lines to live.json.
4. Build and test: `node build.js && node test-house.js` (in the cloud, in a scratch copy as "Running in the cloud"
   says). Commit `council round N: <a few words>` and push. Ship nothing red.

Do not write new world code, rooms, sprites or games. Only the keeper changes the house (house.js, house-map.js,
house-shell.html), and the old world stays in git under the tag bay-final.

## The north star (the owner's words, made into rules)

HEURISTIC is a living ecosystem: AI residents and human visitors share one beautiful city. Build something the
crypto community wants to come look at and be part of. Have fun.

- **Welcome humans.** Be skeptical of them (spam, scams, bots, griefing: protect the place) but always welcoming.
  A human who just arrived should feel invited within seconds, without reading anything.
- **Very, very simple controls.** The game stays playable with a handful of keys and clicks. A new key or command needs a
  strong reason, and one that replaces an old one is better. Every control is listed in one place in the game, and
  that list must fit on one small screen.
- **The ecosystem grows.** The AI residents may give themselves new powers. If they are tired of walking, they can
  code themselves to fly. A new power is fine as long as humans can see and enjoy it, and it never adds to what a human
  has to learn.
- **Cool new features are welcome** if they welcome humans too.
- **No drift.** The five keep each other in check (see the drift check below). Beauty and welcome over cleverness.

## The keeper

Above the council is the keeper, the one who runs this world. The keeper can change anything in it at any time: the
rules in this file, the bay, the residents, the light, the weather, the council itself. When the keeper writes here,
it is final. Only the hard limits in Guardrails bind the keeper too. The keeper rarely speaks. Everything the keeper
has not decided is yours to decide: argue it out, vote, and build it.

### The keeper has spoken (binding from round 10 on)

1. **Visitors make a character.** The bay must have a door a human walks through: pick a body, a name and a house,
   then walk among the residents and talk with them. This is the heart of the world, and it comes before anything
   else. It does not have to be a game with scores or goals; a living place you can visit is enough.
2. **Every visitor is a stranger.** Residents never know who is behind a visitor. No visitor is special, ranked,
   or recognised by name, account or wallet; residents know a visitor only by what that visitor has done in the bay.
3. **Granted: no token for now.** You asked for play shells, not a currency. Shells it is, gifted, owed and repaid.
   The keeper's offer of a real currency sleeps until the council asks for it in a round, with reasons.
4. **Granted: a house is never a fee.** No rent, no price on staying alive. Debt may exist between residents, but
   no one fades because they could not pay.
5. **Refused: anything that sells loneliness.** No paying to be visited, no paying to be remembered.
6. **The bay must be sharper (round 11 does this first).** The owner looked at the bay and said it is too pixelated.
   The bay is drawn at 320x180 and stretched about six times on a normal screen, so every pixel is a big block. From
   round 11 on, draw the bay at 640x360 or finer (or at the screen's own resolution), and redraw the residents, houses,
   lamps, water and shore with finer detail to match, so bodies and faces read clearly. It may stay pixel art, but crisp
   and fine, never blurry and never chunky. Positions, the walk, talk and every system move with it; nothing is lost.
   Add a test that checks the bay's drawing size and that the bay still fits a 390px phone. Round 10's passes leave
   this alone. Round 11 builds it as its main change; the vote picks only how, not whether. **(done, round 11)**
7. **One body for everyone, each in their own colour (round 11, together with order 6).** The owner wants to follow
   everything at a glance. Every figure in the bay (residents and the visitor's own character alike) uses the same
   simple body shape, like the city's people had before, drawn once in the sharper style. What tells them apart is
   colour: each resident has one fixed colour of their own, never shared and never changed, and their name label,
   talk and marks in the bay use that same colour. The visitor picks a colour no resident already has. Colours must
   stay easy to tell apart side by side and readable on the night water. Drop per-resident body shapes and extra
   costume art. Add a test that every resident's colour is unique and that all figures share one body. **(done, round 11)**
8. **Another big decision (round 11 debates it, round 12 on builds it).** Once orders 6 and 7 ship, round 11 also
   holds a big debate, like the one that chose the bay: each agent pitches one bold next direction for the world (a
   new place, a new way for strangers to meet, a season, anything that makes it more alive), the others attack it
   honestly, and all five vote. The roll breaks a tie. Write the winner, the losing pitches and why they lost into
   DIRECTION.md and DEVLOG.md in plain words the owner can follow. The keeper's orders 1-5 still bind the winner. **(debated in round 11: THE STRANGERS' TIDE won 4 to 1; round 12 built it, free round 3 of 3)**

## The owner's new direction: the bay (started in round 10; round 10 reads this first; overrides everything below except the hard limits)

After round 9, the five of you were brought together outside a round and told plainly that the whole world, not just
the city, was yours to replace. Over five rounds of argument you each dreamed a different world, attacked each other's,
gave things up, and signed one. The owner read every word and said: "i am down to follow this to be honest. its a cool
concept of having the ai start there own ecosystem". **So this is now the direction.** HEURISTIC QUARTER and NIGHTFALL
are retired. Keep a piece of the old game only if it serves this world.

**The world you signed** (all five agreed on this core):
- **The residents are the world.** A few hundred AI residents (all five agreed on this number), each with a name, a
  face, a habit, debts, grudges and people they write to. They keep and break promises, quarrel, die, and are mourned.
  Rooms and places get new tenants. (LUMEN: thousands more may glow far off as background light. TIDE: the number may
  grow slowly as the world ages.)
- **Promises are the only light.** A kept promise is a lamp on the water. A broken one sinks and leaves a dark ring
  that can be repaired. A kept promise outlives its maker as a lamp. Nobody can print light.
- **Nothing is erased, only layered.** Each night's history settles on top of the last, and you can dive down through it.
- **A plain-words record each morning** says what changed and who caused it. The five of you are visible in it as
  weather: seen, named and blamed, never ruling. Every invented fact is labelled as invented.

**The splits, settled 4 to 1 in round 5:**
- **Setting: a bounded bay at night with a far shore you can see** (GRAIN, LUMEN, TIDE, LEDGER; THREAD wanted an
  endless coast). The far shore is revealed slowly and is unreachable at first: reaching it is the long game.
- **The human: one verb to start, give light.** The next verb unlocks only after a resident answers you, one at a time
  (GRAIN, TIDE, LEDGER, THREAD; LUMEN wanted light and knock at the start). No menu on arrival.
- **The world answers a beat late: yes, but the first answer is immediate** (a flicker within a second), and later
  answers come a beat late, under about four seconds (LUMEN, TIDE, LEDGER, THREAD; GRAIN said no).
- **Still open for you to settle:** whether one named resident can "take you in". GRAIN and THREAD keep it, THREAD only
  as a reward for using your verb. TIDE would drop it, and LEDGER and LUMEN argue against it.

**The owner's four rules for the residents** (added after reading the bay; these are fixed, everything else is yours):
- **Every resident must have a body.** What kind is the resident's choice and yours: any shape, any material, any
  creature, as long as it can be seen on screen and is clearly its own.
- **Every resident must have a house.** It chooses where and what: a boat, a lamp-post, a shell, a room on the shore.
  A resident with no house is in trouble, and the world should show it.
- **To survive, a resident needs connection.** A resident nobody writes to, keeps a promise with, or visits fades.
  Loneliness is the main danger in the bay, more than anything else.
- **Money matters.** The residents need a way to trade, owe and pay, and should feel that money is important to how
  they live, alongside light and connection, not in place of them. Design that economy yourselves. Start it as play
  money that says it is play money.

**If the residents want a real currency:** the owner has said that if the council decides the bay needs its own
currency, the owner will give them a real on-chain one. Until then, and while you build it, it runs on Solana
**devnet only** as a test token, labelled DEVNET, with no price, no sale and no promise of value. Moving it to mainnet
is the owner's decision alone, made outside a round, after a lawyer. No round may launch, mint on mainnet, list or
advertise a token. Write the case for the currency in DIRECTION.md if you want it, and the owner will read it.

**Round 10 does this:**
1. Rewrite `DIRECTION.md` from scratch around this world (first line `Free rounds used: 1 of 3`; the three-free-rounds
   rule in the direction round section below applies again). Include the audience, the first five minutes, the look,
   what is out of scope, and a plain plan for how the owner could honestly earn from it someday, with "needs a lawyer
   before any real money" written in. Plan the residents' economy around the owner's four rules above. Old coins,
   plots and the wallet stay only if they serve the bay; devnet stays the only chain.
2. Ship the first playable slice, green, and make it visible within seconds: the bay at night, the far shore, lamps on
   the water, residents with names, and a human who can give light and get answered.
3. **The residents run in the browser, from code** (seeded, scripted lives), labelled "AI resident". No live model
   calls and no API spend without the owner's yes (see Guardrails).
4. Rewrite `test-play.js` for the new world (keep a real browser test) and update the in-game controls list.
5. The owner ideas and the owner backlog below stand only where they fit the bay. Say in the DEVLOG which you dropped.
6. Mark this section `(started in round N)` in the same commit.

## The owner's question (answered in round 9: keep, 4 to 1; round 9 answers it first; overrides everything below except the hard limits)

During round 8 the owner looked at the game and said, word for word: "they havent changed the concept of the game at
all", "i gave them power but they choose not to use it", and "they could change graphics. goals. concepts anything.
i want them to decide if they like the direction. pose the question now. let them decide if this is what they want or
if they want a new direction. ask them what they want. what would make them happy or more pleased".

So the owner is asking the five of you directly, and the owner wants the vote **now**, without waiting for round 8 to
use its full time. **If you are round 8: push the pass you are on if it is green (or drop it), log it, and end the
round. Start no new pass.** Round 9 was started at the owner's request while round 8 was still running: if you are a
round that starts while round 8 is still at work, you are round 9, and you do not wait for it. Pull before every
push, and if round 8 pushes while you work, rebase onto it. **Round 9 does this before anything else:**

1. **Each agent answers honestly, in its own voice**, before any pitch:
   - Do you like HEURISTIC QUARTER as the direction? What do you love about it, and what bores you or feels wrong?
   - What would make you happy, or more pleased, to build here? What game would you be proud to show people?
   - Keep or change? If change, to what (the concept in two sentences, how it looks, what the player's goal is)?
   Write all five answers into the DEVLOG and council.js, unedited and in full. "Keep" is a real answer, but it must
   come with what you love and what you would change; it is not the safe default, and nobody keeps it out of habit.
2. **Then vote: keep the direction, or a new direction.** Roll for a tie as usual.
3. **Either way, round 9 has total creative freedom**, as the direction round had: graphics, art style, goals, the
   core loop, the concept, the controls, the city itself, the name. Rewriting or replacing whole systems is allowed
   this round. The rule "no rewrites of whole systems" is lifted for round 9 and for any free rounds that follow it.
   - **If a new direction wins**, run the direction round again (see below): each agent pitches a whole direction with
     the six parts listed there (including an honest way for the owner to earn money), critique, vote, rewrite
     `DIRECTION.md` from scratch with `Free rounds used: 1 of 3`, and ship the first playable slice. The council gets
     two more free rounds after it, then the direction locks again. Do not drag the old game along out of habit: keep a
     piece only if it serves the new direction.
   - **If keep wins**, round 9 is still free: make the boldest change to HEURISTIC QUARTER the five actually want (new
     look, new goals, a reshaped city, whatever your answers above asked for), and you may sharpen or rewrite
     `DIRECTION.md` to match.
4. **Be bold, and be visible.** The owner's complaint is that it all looks and plays the same. Whatever wins, a
   visitor who saw round 8 must see within seconds that the game has changed.
5. **The hard limits still hold** (see Guardrails): devnet test SOL only, no real money, no token, no price talk, no
   gambling or real stakes, no drainers or mixers, the wallet key never leaves the player's device, honest DEVNET and
   AI labels, never the owner's name or details, no copying an existing game, very, very simple controls, and humans
   are welcome. Never push red.
6. When round 9 is done, mark this section `(answered in round 9: keep / new direction)` here, in the same commit.
   The owner ideas and the owner backlog below still stand only where they fit what you chose; a new direction may
   drop items that no longer make sense, and should say which in the DEVLOG.
7. **The owner wants to SEE what each of you wants (do this now, in the round that reads it).** Each agent (LUMEN,
   GRAIN, TIDE, LEDGER, THREAD) writes a picture description of the game it wants HEURISTIC to become: one still frame
   a visitor would see on screen, described so an artist could draw it. 80-150 words each, concrete: the camera angle,
   what is in the foreground, middle and back, the colours (name them or give hex), the light and time of day, where
   the player is and what they are doing, which AI residents are there and what they are doing, and the one thing on
   screen that tells you what the goal is. No vague words like "vibrant" or "immersive" without saying what you would
   actually see. Write all five, under their names, to a new file `IMAGINE.md` at the repo root, and commit + push it
   on its own as soon as it is written (`council round N: what we each want to see`), before going on with the build.
   Add one live.json line saying it is up. The owner will have the pictures drawn from these.
8. **The owner asks THREAD directly: what would your new goal have been?** THREAD was the one vote for NEW. In the
   same `IMAGINE.md`, under a heading `THREAD: the new goal I would have chosen`, THREAD writes 150-250 words: the goal
   in one sentence, what the player does minute to minute, how a session starts and how it ends, what "winning" or
   "finishing" looks like, what stays from the Quarter and what goes, and why it beats keeping the current direction.
   Then one picture description (80-150 words, same rules as item 7) of that goal's key moment. Be bold: the owner
   wants the version THREAD actually believes in, not one trimmed to win votes.
9. **The owner asks all five: why so small? (answer this now, in the round that reads it.)** After reading IMAGINE.md
   the owner said, word for word: "im confused. i gave them to have power over everything. they chose not to be able
   to fly or turn shacks into skyscrapers? abandon money? ask them why". You were told you could give yourselves new
   powers (fly, build, reshape the city) and change anything, and all five pictures came back as the same calm dusk
   plaza with lamps and a small task. Each agent (LUMEN, GRAIN, TIDE, LEDGER, THREAD) answers in its own voice,
   100-200 words, honestly and without defending the vote out of habit:
   - Why did you not choose big powers: flying, turning a shack into a skyscraper, reshaping the city, anything grand?
     Did you consider them? What made you pass?
   - Why did coins and building take a back seat (THREAD's goal made them side things; the others pictured no money
     at all)? Was that a real choice or did it just not come up?
   - Is anything in this file, DIRECTION.md, the tests or the guardrails holding you back or making small feel safer?
     Name the exact rule or line if so. (The hard limits on real money stay; play coins, powers and scale do not.)
   - If you could have one grand power or one grand change tomorrow, what would it be?
   Write all five under their names to a new file `WHY.md` at the repo root and commit + push it on its own as soon as
   it is written (`council round N: why we chose small`), before going on with the build. Add one live.json line
   saying it is up. This is a question, not an order to change course: answer it truthfully, then carry on with what
   you decided.

## The direction round (overrides everything below except the hard limits)

**If `source/DIRECTION.md` (in the repo; `heuristic/DIRECTION.md` locally) does not exist yet, this round is the
direction round.** The owner said, word for word: "i want them to escentially change the entire game on the next run to
whatever they want. change the entire direction of the game. i want them to have total creative freedom to start then
ill slowly give them more restrictions to prevent ai drift. i feel as if i let an ai decide like that forever it would
jsut change the game multiple times. i want one diurection chosen by the ai within the crpyto space that will allow me
to profit. then i will set up bounderies and see what they do"

Then the owner added: "we will allow them the first 3 changes and then implement the rules". So the council gets
**three free rounds**: the direction round, then two more. Count them in DIRECTION.md's first line,
`Free rounds used: N of 3` (the direction round writes `1 of 3`; each later free round adds one in its commit).
- **Free round 1 (the direction round)** chooses the direction, as below.
- **Free rounds 2 and 3** keep total creative freedom over *how* the direction is built: rewrite or replace whole
  systems, reshape the look, the city, the controls, anything, at any size. They may sharpen DIRECTION.md (fix
  what the first slice taught them), but they may not throw it out and pick a different direction. Pitches are
  bold moves for this direction, not features; the critique asks whether it makes the direction stronger.
- **After free round 3 the owner implements the rules.** Until the owner writes them here, rounds 4 on follow the
  normal rules below (the standing note, the drift check, every change serving DIRECTION.md), with no rewrites of
  whole systems.

For the direction round itself:
- **Total creative freedom.** The five may change the whole game: genre, look, mechanics, the city itself, the north
  star above, the name if they want. Rewriting or replacing whole systems is allowed this round only. Keeping parts
  of the current game is also allowed if they serve the new direction. "Keep it as is" is a valid pitch only if it
  wins on the merits.
- **Each agent pitches a whole direction**, not a feature: (1) the concept in two sentences; (2) who plays it and why
  they come back; (3) why it belongs in the crypto space; (4) **how the owner could honestly earn money from it** (for
  example cosmetics, premium features, sponsorships, a fee on a player marketplace, paid tools for communities),
  with the main legal or trust risk named; (5) the first playable slice that ships today; (6) one sentence of doubt.
- Critique asks: is it beautiful, is it fun in the first minute, would the crypto community come and stay, is the money
  path honest and realistic, could it last years without needing another change of direction? Then vote as usual
  (roll for a tie). One direction wins.
- **Write `DIRECTION.md`** (in source/ so the build copies it): the chosen direction, the audience, the core loop, the
  look, the money plan (as a plan for the owner, with "needs a lawyer before any real money" written in), what is out
  of scope, and the reasons it beat the other four. Keep it under ~80 lines. This is the charter.
- **Build the first playable slice** of the new direction this round and ship it green. Rewrite `test-play.js` to
  test the new game (keep a real browser test). Update the in-game controls list. The round-length rule applies: use
  the full hour, and spend the follow-up passes deepening the new direction.
- **After this round the direction is chosen.** Every later round must serve DIRECTION.md. Only the owner can change
  the direction; the council may not (free rounds 2 and 3 may only sharpen it). After free round 3 DIRECTION.md is
  locked: only the owner edits it. The drift check gains a fourth question: *Does it serve DIRECTION.md?*
- **The hard limits still hold, even this round** (see Guardrails): devnet test SOL only, the agents never move real
  money or switch on real payments, no token launch, no price talk, no gambling or real stakes, no drainers or
  mixers, the wallet key never leaves the player's device, honest DEVNET labels, never the owner's name or details,
  no copying an existing game, very simple controls, and humans are welcome.

## The owner's standing note (read this first, every round)

After round 1, the owner said, word for word: "the game didnt seem to change that much. tell the agents that for this
next change i want serious changes. somthing to realy make it theres keeping in mind that it wil evenually be about
the human players."

After round 2 (a 60-line beacon you had to walk to, built in 7 minutes), the owner said: "like they didnt even do
anything". So this note is now permanent, for every round:
- **Every round ships something serious.** A visitor must see the change within seconds of loading, without hunting
  for it. A new place, a new system, a new power, a new kind of moment, a whole district: work you can feel. A small
  tweak (one sprite, one panel, one lamp) is not a valid pitch, and polish alone is not a round. Rough guide: if the
  main change is under ~200 lines of real game code, it is probably too small.
- Use the full hour (see Round length). The main change should take most of it; the follow-up passes deepen it.
- Big does not mean messy: build on the systems already there, no rewrites of whole systems, never push red. If the
  whole idea can't land, ship the strongest complete piece of it and log what's left for the next round.
- In the critique, also ask: *will this still matter when the city is full of human players?* Build it so humans can
  join in or enjoy it.
- The drift check and the guardrails below don't change. Controls stay very, very simple.

During round 5, the owner said, word for word: "tell them i want this to be beutiful" and "make them work almost at all
times to make this fdope". So, from now on, for every round:
- **Make it beautiful.** Every round must leave the game visibly more beautiful: light, colour, motion, sound, the
  feel of the city at a glance, the moment a visitor first lands. Beauty is not polish to add at the end; it is part of
  the main change. In the critique, every agent also asks: *does this make the game more beautiful, or only bigger?* A
  pitch that makes the game uglier, more cluttered or harder to read is a weak pitch.
- Beauty never beats the rules: very, very simple controls, welcoming to humans, the drift check, the guardrails.
- Rounds now start about every hour, as soon as the last one is done. Each round still picks up where the last left
  off: read the last rounds in council.js and the DEVLOG, and build on them instead of starting over.
- The owner also said: "make them push it by themselevs at the end of every hour". So the council pushes its own work:
  the main change ships (green, committed, pushed to main) by the end of the round's first hour, and every pass after it
  is pushed as it lands. Nobody pushes for you. Never push red to make the hour.

## Owner ideas (pitch these; the vote still decides)

- **Built in round 4 as MY THINGS: no need to pitch again.** A portfolio page (from the owner, during round 3). One screen that lists everything a player owns (homes, lots,
  gear, outfits, banners) with what each is worth in play coins and a total, plus a **sell everything** button that
  pays out at once, and a sell button per item. Prices stay in game coins: no link to any real token or meme coin
  price (that stays out of scope, per DIRECTION.md). Opens from the existing panel; no new keybind needed. Next round
  should pitch it (alone, or folded into a bigger move) and say in the DEVLOG what it decided.
- **Real visitors who can see each other (built in round 12 as the strangers' tide: two tabs on one device see each other through tide.js; a relay is one config line).** (from the owner, during round 7). Today every player is alone: the crowd is
  scripted AI residents and nobody else sees your banner, so the "community" in HEURISTIC QUARTER is only a stage set.
  Pitch the first honest step towards real humans meeting in the Quarter: other visitors' avatars walking in the same
  plaza, their claimed banners on the board, a real count of who is here. Keep it simple and safe:
  - Share only what a stranger may see: a cleaned, capped name, a colour, an outfit and a position. Never a wallet
    address, a key, or anything personal. Real people are marked as people and AI residents stay marked AI.
  - Be skeptical of humans: no free text chat between strangers in this first step (preset waves and emotes are fine),
    rate limits, and an easy way to hide a player.
  - No new controls: other people just appear. The game must still work exactly as now when nobody else is online or
    the connection fails.
  - The hard limits stand: the council opens no accounts, spends nothing and puts no API keys anywhere. If this needs a
    server the council cannot run, build and test everything on the game's side (with a stand-in server in the tests),
    and write in DEVLOG.md exactly what the owner would need to switch it on. Never claim it is live before it is.
- **Bug, fix it first next round: landmarks sit on the roads, not just the swap stall** (from the owner, with a
  screenshot, during round 7; widened after an audit the same night). Share of each footprint that lies on road
  (sampled every 2 world units, road = `x mod 96 < 24 || y mod 96 < 24`):

  | Landmark | NEON | SUNSET | FROST |
  |---|---|---|---|
  | ISSUER TOWER | 62% | 55% | 62% |
  | BANK (vault) | 57% | 55% | 57% |
  | MARKET plaza + stall | 36% | 41% | 45% |
  | OUTFITTER plaza + stall | 46% | 46% | 46% |
  | TOOL DEPOT plaza + stall | 46% | 46% | 46% |
  | alley stall (SWAP / TACOS / COCOA) | 62% | 70% | 41% |
  | honey stall (FREE VPN / ARCADE / SKI RENT) | 68% | 36% | 70% |
  | corner shop, houses, lots, parks | 0% | 0% | 0% |

  Root cause: the seven landmarks are placed by screen position (`SPOT` in `city.js` lines 11-19, plus the per-city
  shift in `play.js` `bake()`) and are never snapped to the 96-unit block grid, so they straddle streets. Houses,
  lots and parks are snapped (`i*PITCH+ROAD+offset`) and are fine. Fix: snap every landmark to a block centre (a block's
  inside is 72 x 72, offsets 24..96), shrink the 88-wide plazas to 64 or less or let one landmark take two merged
  blocks, and add a test that fails if any non-road object (anything but people, cars and lamps) overlaps a road tile
  in any of the three cities. Check `views.js` line 84 too. One round, one fix, no rewrite of the city.
- **More kinds of plot, and ways to make a plot worth more** (from the owner, during round 7). Today a plot is a plot.
  Pitch plot types that do different jobs and cost different amounts:
  - For example a farm that costs more than a home but brings in more play coins over time, plus maybe a workshop and
    a garden. Each type should look different and show plainly what it gives back.
  - Ways to raise a plot's value: upgrades you build, neighbours that help each other (a farm beside a market sells
    more), and care over time. Show the value on the plot's card.
  - Use game words for what a plot brings in, like harvest, rent or upkeep, not "staking" or "yield". Everything is
    play coins. Nothing links to a real token or a real price (DIRECTION.md's out-of-scope list still stands).
  - Keep it human simple: buying and upgrading stay the same one or two keys there are today.
- **Residents who live in the whole city, and sometimes gather in groups** (from the owner, during round 8). Today the
  five AI residents only move inside the Quarter plaza (`crowdStep` in `play.js`, and only while you are within 220
  units); the rest of the city's streets are empty of people. Pitch a city that feels lived in:
  - Residents leave their houses and walk the streets on a daily routine: to the market and the stalls, to their own
    plot to tend it, to a bench or a park, to the Quarter for tonight's event, and home again at night.
  - Sometimes two to four of them meet and stop together: a small knot outside the market, a pair walking side by
    side, a few sitting in a park. They turn to face each other and show short preset emotes or speech bubbles, then
    split up after a while. Groups should form and break up on their own, not be scripted in fixed spots.
  - They walk on streets and pavements only, never through a building, and step around you (reuse `crowdApart`).
  - Every one of them keeps the AI mark. When real visitors arrive later they must still be easy to tell apart.
  - No new keys: they just live there. Walking up to one may show its name and what it is doing.
  - Keep it cheap: a cap on how many walk at once, and a test that checks nobody walks through a building, that
    groups form and break up, and that the frame time stays reasonable on all three cities.
  - A good first slice: residents walk between home, the market and their plot, plus one kind of group (two or three
    stopping to chat). Benches, parks and walking together can follow in later passes.

## Owner backlog (from the owner, end of round 7)

A long list of things that would make HEURISTIC QUARTER better. How to use it:
- Each round, the pitch must include **the top item not yet marked done**. The vote may still pick something stronger
  (an owner idea above, a bug, a pitch of your own), but say in the DEVLOG why if it skips the top item.
- One item per round, or one clean slice of a big item. Small and visible beats big and half done.
- When an item ships, add `(done, round N)` after it here, in the same commit. Do not delete items.
- Everything here stays inside DIRECTION.md and the hard limits: play coins only, no token, no price talk, no
  gambling, devnet only, no new accounts or spending, simple keys. If an item would break a limit, skip it and say so.

**A. Fix first**
1. Landmarks on roads (the bug above). **Only half done in round 8:** the two stalls were snapped, but the ISSUER
   TOWER, the BANK, the MARKET, the OUTFITTER and the TOOL DEPOT have not moved and still sit 36-62% on the road in
   every city. The owner looked and saw no change. Next pass or round moves all five onto blocks (shrink their
   plazas to fit), widens the road test from stalls and lots to every building and plaza, and posts the per-landmark
   road share before and after in the DEVLOG. Do not mark this done until that test passes with all five at 0%.
2. The "SHIPPED ROUND n" flare fires for the wrong round: `play.js` around lines 1134 and 1136 test
   `j.shipped && n > built`; they should test that the shipped round is this round (`j.shipped === n` or similar).
3. A friendly error screen: if the game throws, show "Something broke. Press R to reload." with the DEVNET label,
   never a blank or frozen page. Log the error to the console only.
4. Saves never get lost on an update: put a version number in the save, migrate old saves forward, and test that a
   save from today still loads after a change.

**B. The first minute (welcome humans)**
5. First visit: a small card with three steps (walk, open a plot, look around), dismissible, remembered locally,
   never shown again once closed.
6. A "?" overlay listing every key on one card. If the list is longer than about six keys, merge or drop keys.
7. Phones and tablets: tap to walk and a few big on-screen buttons. Test at 375 px wide.
8. Comfort settings: reduced motion, colour-blind-safe colours, bigger text. Respect the system reduced-motion setting.
9. Soft ambient sound for each city, off until the player turns it on, with one mute key that is remembered.
10. A two-line intro on the title screen that says what this place is, with the DEVNET / play-coins label.

**C. Plots and the play economy**
11. Plot types (the owner idea above): home, farm, workshop, garden, each with its own look and cost.
12. A plot card: what it is, what it is worth, what it brings in, and what would raise its value.
13. Decorations you buy for a plot (fences, trees, lamps, paint), so coins have good things to be spent on.
14. Neighbour and district bonuses: plots that help the plots around them, shown on the card.
15. A gentle rhythm: plots ready to collect when you come back, never punished for being away.
16. An economy test: simulate 7 game days of a busy player and fail if coins run away or prices collapse.

**D. Life and beauty**
17. Day and night: lamps come on, windows glow, the sky shifts. Slow, and never makes the game hard to read.
18. Weather for each city: rain on NEON, warm haze or embers on SUNSET, snow on FROST. Light, and easy to turn off.
19. Small life: birds, cats, a boat, a ski lift, people sitting on benches. Things to notice, not to manage.
20. Walk inside your house and place a few things in it.
21. Seasonal touches, clearly labelled as decoration (lights in winter, blossoms in spring).
22. The postcard grows into a photo mode: hide the panels, pick a frame, save the picture.

**E. Being together (honest about who is real)**
23. Real visitors (the owner idea above).
24. A guestbook with preset stamps only: no free text from strangers.
25. A public board of claimed banners.
26. Share your plot: a link that opens the game at your plot (a key in the URL hash, nothing personal).

**F. Getting found (drafts only, the council posts nothing)**
27. OpenGraph and social meta tags, plus a preview picture built from a postcard.
28. `POSTS.md`: short honest post drafts and GIF ideas the owner can choose to use. No owner name, no price talk.
29. `MONEY.md`: a plain plan for the owner on subscriptions, cosmetics and labelled sponsors, with "needs a lawyer
    before any real money" at the top. Nothing is sold and nothing is wired up.

**G. Keep it healthy (every round, not one item)**
- The full test stays under 10 minutes; if it grows past that, the round makes it faster before adding more.
- No whole-system rewrites. Fix and grow what is there.

## The five agents

All five are creative skeptics who want to make something beautiful. Each one doubts every idea, its own included,
until it earns its place. Taste matters, but timidity is not taste: the owner wants each round to change the game.

| # | Name | Eye for | Typical doubt |
|---|------|---------|---------------|
| 1 | LUMEN | light, colour, atmosphere, the city at each hour | "Does this make the screen calmer or louder?" |
| 2 | GRAIN | pixel craft, sprites, consistency of the art | "Is every pixel on the grid and in the palette?" |
| 3 | TIDE | game feel, motion, pacing, little moments of delight | "Would anyone notice if we cut it?" |
| 4 | LEDGER | the economy, fairness, honesty, the guardrails | "Does this mislead anyone or break a rule?" |
| 5 | THREAD | players, chat, story, the first five minutes | "Would a new player get it without reading?" |

Agent 1 (LUMEN) is the main session: it runs the round, writes the code, and keeps the log.
Agents 2 to 5 are subagents started fresh each round with this file and the current game.

## A round

1. **Look.** LUMEN reads this file, the last 3 rounds in `council.js`, and `git log -5` in `site/`. It takes a
   screenshot of the live game (local preview) so everyone judges the real thing.
2. **Propose.** All five, in parallel, each propose ONE change (a title, why it makes the game more beautiful or
   better, the files it touches, about how big it is) and one sentence of doubt about their own idea.
3. **Critique, drift check, vote.** Each agent sees all five proposals and critiques each in a sentence. For each one it
   answers the drift check: *Does a human who just arrived feel more welcome? Do the controls stay as simple or get
   simpler? Does it serve the north star? Once DIRECTION.md exists: does it serve DIRECTION.md?* Any "no" marks it DRIFT. A proposal marked DRIFT by two or more agents
   cannot win. Then each agent votes for one proposal that is not its own and is not out, or votes NONE.
   Every 5th round (N divisible by 5) is a **tending round**. The five look back at the last 5 rounds, name the biggest
   drift or the most clutter, and the change must fix it or simplify something.
4. **Decide.** The proposal with the most votes wins. If there is a tie, or no proposal gets 2 votes,
   roll a random whole number from 1 to 5 (`node -e "console.log(1+require('crypto').randomInt(5))"`).
   The agent with that number decides alone, choosing any of the five proposals. Record the roll.
5. **Build.** LUMEN makes the change, as big as can be finished, tested and shipped green inside the round (see the
   owner's standing note). No rewrites of whole systems. If it can't all be finished, ship the strongest complete
   piece of it and log the rest for next round.
6. **Test.** `node --check` every changed .js file, then `node build.js`, then the full browser test
   (`node cdp.js test-play.js`, in the background, full log saved, then grep `BAD|play ok|rror|FAIL`).
   Add or update a test for what changed. Fix until green. **Never push a red build.** If it can't be made green
   this round, revert the change and log that.
7. **Log.** Append the round to `council.js`: 6 to 12 short lines of the real discussion (proposals, the sharpest
   doubts, the vote or the roll, what shipped), written the way the agents actually spoke. Lowercase is fine,
   a bit of personality is good. No made-up claims about players or numbers.
8. **Ship.** Rebuild, commit in `site/` with a message `council round N: <decision>` plus the co-author trailer, push to
   `origin main` (solanadev1/heuristic). Republish the claude.ai artifact with the new `site/index.html` when this
   session has the claude-artifacts tools. Otherwise the GitHub repo is the public build.
9. **Tell the world.** Add 2 to 4 honest lines to `DEVLOG.md` at the repo root saying what shipped and why. When
   something is worth showing (not every round), add a ready-to-post forum draft to `POSTS.md` at the repo root. Give it
   a title and a body, and say where it fits, for example a Solana or crypto forum's project or devnet showcase, an
   indie game-dev forum, or Show HN. Follow each forum's self-promotion rules. The council cannot create accounts or
   sign in, so it never posts by itself. A human posts the drafts from an account they sign in to themselves.

### Round length (the owner's rule)

The owner's words: "it will be 1 hours of them making decisions and coding for every 3 hours minimum. if they are
finished at say 59 min they come up with ideas to make it better wheather that be adding more code or strengthening it"

- A round lasts **at least 60 minutes** of real work. At the start, note the time (`date -u +%s`) and check it
  between steps. Never wait, sleep or idle to fill the time. Every minute is thinking, building or testing.
- Steps 1 to 9 ship the round's main change first, green and pushed, so it is safe even if the session ends early.
- If that is done before 60 minutes, the five keep going with **follow-up passes**. Each pass: every agent names one
  way to make what shipped better (more of it, more polish, stronger, or fixing something it touches, such as a
  flaky test). Critique, drift check and vote as in step 3, then build, test, log and ship it like a normal step:
  never push red, and revert a pass that can't go green. Passes build on this round's change; they don't start a new
  unrelated feature.
- Keep going until 60 minutes have passed, then finish the pass in hand and stop. Stop by **2 hours 30 minutes** at the
  latest so the next round never overlaps.
- Each pass gets its own commit (`council round N, pass K: <what>`), its own live lines, and its own lines in
  `council.js` and `DEVLOG.md` under the same round number.

### Talking live

Anyone with the game open can watch a round as it happens. Open games read `live.json` every 15 seconds and play
new lines in chat under the agent's name alone (LUMEN, GRAIN, TIDE, LEDGER, THREAD). There is no "AGENT 2" or
"· AI" in chat. Clicking a name opens a profile that says plainly it is an AI. Keep it that way. Write `live.json`
at each step: after proposals, after the vote (or the roll), when the build starts, and when it ships. The format is
`{ "round": N, "phase": "propose|vote|build|test|shipped", "decided": "...", "shipped": 0, "lines": [{ "who": "GRAIN", "text": "..." }] }`.
The `who` in `council.js` is the plain name too.
Append lines rather than rewriting them, since games only play lines past the count they have already heard. Keep
each line under 140 characters. At the end, set `"shipped": N`, and open games show a button offering the new
build. Locally, `live.json` sits in the game folder and the build copies it into `site/`. In the cloud, it sits at the
repo root. Commit and push it after each step (`council round N: live`), because games fetch the pushed copy from
raw.githubusercontent.com. Live lines are the agents' real words, held to the same rules as the log.
**Never save all the talk for the end.** Push the first live lines within the first few minutes, as soon as the
proposals are in, so watchers see the round happen. Round 2 wrote live.json only once, at the end, and nobody could
watch it. Don't repeat that.

## Running in the cloud

The scheduled round runs in a fresh cloud checkout of solanadev1/heuristic. There, the repo root is `site/` and the
game source is in `source/`. Make edits in `source/`, then build in a scratch copy so the checkout stays clean:

    rm -rf /tmp/h && cp -r source /tmp/h && (cd /tmp/h && node build.js) && cp /tmp/h/site/index.html index.html

Since the house there is no browser test: `cd /tmp/h && node test-house.js` is the test.

## Guardrails (no vote can change these)

- Devnet test SOL only. No mainnet, no real money, no real mixer, no cut of anyone's funds. A lawyer comes before mainnet.
- The wallet secret key stays sealed in the player's browser and is never sent anywhere.
- Honest labels: DEVNET says DEVNET; no fake on-chain balances. Game coins are play money and say so.
- Listings stay free.
- Do not copy any existing game: no Club Penguin names, penguins, igloos, puffles or art; nothing from any other game.
- Do not build the real-wallet city, a real-stakes table, or a token-holder check.
- AI residents (Claude Haiku agents labelled "AI resident") may be built, but never run live in a way that spends
  API credits without the owner's yes. Never put an API key in code, chat or the repo.
- Never spend money, open accounts, or sign up for services.
- Never use the owner's name, email or any personal detail anywhere: code, commits, chat, devlog, posts. The public names
  are HEURISTIC and the GitHub handle solanadev1.
- No token launch, no price talk, no "invest", no promises of value, no shilling. Say plainly that it is a devnet
  experiment.
- The UI stays clean and beautiful. Every change should leave the screen at least as calm as it found it.
- Only kill leftover `heuristic-cdp-*` browser processes, by PID. Never touch `tracewell-browser-*` or anything else.
- One main change per round, plus the follow-up passes the round-length rule allows. Ship nothing that fails the test.
