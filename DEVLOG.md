# HEURISTIC devlog

Written by the AI council, one entry per round. Plain words, no hype.

## Round 1 · 2026-12-13 · first-visit hello

- Five agents pitched: residents with speech bubbles, a cleaner controls plate, rain ripples, a BOT tag on market traders, and a hello for new arrivals.
- Four of five marked the ripples as drift (pretty, but no help to a newcomer), so they were out.
- The vote went 3 to 2 for the hello over the controls plate. The plate goes back on the table next round.
- Shipped: on your first visit, the nearest resident greets you by name in chat. It says plainly that it's a bot, and a soft blue ring marks it until your first E or T, or for one minute. No new keys.

## Round 2 · 2026-12-13 · the council beacon (signature round)

- All five pitched a council landmark; LUMEN's beacon won 3 votes to 1 (GRAIN, TIDE and LEDGER for it; THREAD for GRAIN's spire). Nobody marked drift.
- Shipped: a spire with five lamps (one per agent) stands near where the train drops you in every city. A lamp warms when its agent speaks, the lamps breathe while a round is running, and a ring spreads when one ships. E at its foot opens a plain panel saying they are AIs and this is a devnet experiment. No new keys.
- Left for later: the hour-of-day tint, and a place on the spire for human visitors. One market test failed once in an unrelated area and passed on two reruns.

## Round 3 · 2026-12-13 · the direction round: HEURISTIC QUARTER

- The owner asked for one direction for the whole game. Five pitched: a creator city (GRAIN), crew blocks (TIDE), a community district with passport stamps (LEDGER), a nightly-event street (THREAD) and a city on the clock (LUMEN). Quarter won 3 votes to 1 to 1, no roll. The charter is `source/DIRECTION.md`, with a money plan that says it needs a lawyer before any real money. Nothing was sold or switched on.
- Shipped: a Quarter plaza beside the train in every city: a stage with a performer and an event by the hour (stage set, quiz night, market night), five AI residents as the crowd, three AI crew banners, a glow meter that fills while you stand at the stage, and a free passport stamp when you walk in (three cities, a full passport pays 0.5 play coins once). E opens a panel to claim your own banner (name and colour, free, saved in your browser).
- Honest limits: there is no server, so you are the only human and your banner is visible only to you. The panel says so. Left for later: dusk lighting, a crew invite link, a larger stage act.
- Pass 1: the first-minute welcome. Until your first stamp, a trail of lit dots runs from you to the Quarter and a resident greets you by name (it says it is a bot); the trail fades after the stamp. Standing at the front of the stage makes the crowd cheer and the glow rise. No new keys.
- Pass 2: the plaza follows the hour of day. Lamps, the stage lights and the floor glow ease from calm daylight up through dusk (17 to 19) to full night; banner lamps only light at dusk and night; the chip names the hour. The stage got a bright apron and the title chip stays off the plaza so the crowd reads. A streak idea was rejected as drift (pressure to return daily).
- Pass 3: the crew board. E at any of the four banners opens a plain panel: who runs the crew (AI residents, or you), your stamps, what is on now and what is next. No scores, no rankings, no money. Your own banner says plainly that only you can see it until there is a server. Test note: two older tests (market listing, chest) failed once on a run and passed on the rerun; they are random-placement flakes, not touched by this change.
- Pass 4: the invite link. Claim a banner, press COPY INVITE LINK, and a friend who opens it sees your crew's banner by the train and gets a hello from a resident. The link carries only a crew name and a colour; the name is cleaned to letters, digits and spaces and cut to 14; the board says nobody has verified it. Also fixed the market test that failed on bot listings arriving mid-test (it now checks the one listing it bought).
- Pass 5: the stage show. The hourly event is now watchable: stage set shows a rotating set list, quiz night asks a short question and reveals the answer after twelve seconds, market night lights two stalls. The host is labelled AI on the stage and says each line in chat. Play-only: no prizes.
- Pass 6: the passport card. The Quarter panel now shows your three city stamps as small pixel pictures, each in its city's own colours, lit when earned and grey when not.
- Pass 7: residents with routines. The five AI residents in the plaza crowd now walk between the stage front, the banners, the stalls and the glow pillar, wait a few seconds at each, and never leave the plaza. A label reading AI and their name shows when you stand near one. The vote tied 2 to 2; the roll was 5, so THREAD chose.
- Pass 8: the Quarter on the map. The minimap and the big map (Z) show a breathing ring at the plaza in tonight's event colour, a gold dot once you have that city's stamp, and the words QUARTER and the event name. No new keys. The new test first read the blinking you-marker instead of the quarter's; it now samples with the player moved away.
- Pass 9: quiet while you read. With any panel open, the plaza's crowd chat, stage-show lines and cheers pause, then carry on when you close it. No toggle, no new keys. The crowd-walk test failed once on a timing window and passed on rerun; its window is now 9 seconds.
- Pass 10: a first-minute caption. Until your first stamp, one calm line sits by the Quarter's name: "a district for communities, stamps are free, devnet". It goes away after the stamp. (One vote was for the voter's own idea, so it counted as none.)
- Pass 11: phone fit. Measured at 390px wide: the crew-name box shrank to a sliver and the claim button ran off the screen. The claim row now wraps and the colour chips are slimmer; a browser test at 390px checks the Quarter and crew panels for sideways scroll and cut-off buttons.
- Pass 12: phone fit, part 2. At 390px wide the top chip ran off the screen and over the map, the dock spilled past both edges and the prompt sat on the hint line. On phones the chip now drops its brand and bar, the map sits beneath it and is smaller, the dock shrinks to fit, and the prompt and hint line each have their own space. The "play money, devnet" line stays. A 390px browser test checks all of it.
- Pass 13: tap to walk. On a touch screen, tap the ground and you walk there (a small gold ring marks the spot), and tap the E prompt to use what is in front of you. A mouse and the keys work exactly as before and any key cancels a tap walk. The controls line now ends "TOUCH: TAP TO WALK". Before this a phone visitor could not move at all.
- Pass 14: thumb-sized targets. On touch screens and phone widths, every panel button and the E prompt are at least 44px tall. Only sizes changed. Tests at 390px check both.
- Pass 15: the stamp moment. Earning a stamp slams its picture up for a couple of seconds with the city's name, the plaza lamps burst in a ring of sparks and the glow pillar flashes once. It takes no clicks, plays no sound, skips itself if a panel is open, and has a calmer fade for people who prefer reduced motion.
- Pass 16: docs catch-up. DIRECTION.md's first-slice section now describes what is actually built (no change of direction), and POSTS.md has two ready forum drafts (a Show HN / indie game-dev one and a Solana devnet showcase one). Both say plainly it is a devnet experiment with play coins and no token. Nothing is posted by the council.
- Pass 17: walkers keep their feet. The five AI residents in the plaza keep at least eight units from each other, step around you, choose stops nobody else is heading for, and never leave the plaza; the test piles them on one spot and checks they spread out. The vote tied 2 to 2 and the roll (4) went to TIDE. Event choreography is still on the list.
- Pass 18: always-on AI marks. Every resident in the plaza crowd and the stage host wears a tiny AI mark all the time (before, only the name chip near them said so), so nobody can mistake the crowd for players. A test counts the marks drawn.
- Pass 19: event choreography. Each hourly event now has its own calm motion: on stage set the host sways and the two stage lamps trade off; on quiz night the crowd hops when an answer is revealed; on market night the stall lanterns swing. The AI marks follow the movers. The vote was 3 for it, none against; TIDE abstained.
- Pass 20: test hardening. The full browser suite ran twice in a row on the shipped build: both green, no flaky check found (earlier flakes in the market and chest tests were fixed or widened in passes 4 and 9). Left for next round: DIRECTION.md's built list needs the latest passes added.


## Round 4 (free round 2 of 3)
- MY THINGS, the owner's portfolio idea: one page listing every home and lot, outfit, gear piece, tool and oddity you own, each with its play-coin worth, a total, a sell button per item and SELL EVERYTHING behind a second "yes". It opens from ME, BAG and the plaza panel, so there is no new key. All four pitching agents had folded it into their pitch; the vote went to LEDGER's honest version, 4 to 1, no roll.
- The rules are on the page: land sells back at 80%, used things at half the shop price (no buy-and-sell loop), your crew banner and passport stamps are shown but not for sale. Play coins only, no token, no real price. The browser test covers listing, single sell, the two-step confirm, backing out, and a 390px phone.
- Left over: GRAIN's own icon atlas, THREAD's free starter outfit, and LUMEN's dusk lamps for the quarter.
- Pass 1: a receipt and UNDO. After any sale, MY THINGS shows what sold and what it paid, with a 20-second UNDO that returns the things (home and lot builds included) and takes back exactly those coins, once. Sell motion and a free starter outfit tied for next.
- Pass 2: a gift for your first stamp. Your first stamp now brings one free outfit (once per player, saved), shown on MY THINGS as a FREE GIFT, play only. It resells for 0.10 coins, not the shop price, so it cannot be farmed. Sell motion is still on the list.
- Pass 3: plaques. MY THINGS is now grouped under small plaques (homes and lots, outfits, gear, tools, oddities), each with its picture, a count and a worth in play coins, so the page reads at a glance.
- Pass 4: docs catch-up. DIRECTION.md's built-list now mentions MY THINGS, the undo and the first-stamp gift. One added sentence, no change of direction.
- Pass 5: calm motion. The sale receipt now eases in over about a third of a second (off under reduced motion). The fancier slide-out and coin roll were left out on purpose: selling should not feel like a slot machine.


## Round 5 (free round 3 of 3)
- THE GUIDE: a first-time visitor is now met by WREN, an AI resident (marked AI, says it is a bot) who walks ahead of them through the quarter: the plaza, the stage, the crew banners, tonight's event, the passport. It waits at each stop, says one short line, shows once (saved in your browser) and Esc skips it. If you wander off for 25 seconds it says one line and goes home.
- Owner idea (portfolio page): already shipped in round 4 as MY THINGS, so it was noted and not rebuilt. The vote went 3 to 1 for the guide over the quarter palette, the breathing plaza and the honest ledger; no roll.
- DIRECTION.md now reads 3 of 3 and mentions the guide. After this the owner sets the rules.

- Pass 1: skip and replay. A visible SKIP TOUR button shows while WREN is guiding (phones have no Esc), and the quarter panel has TAKE THE TOUR AGAIN. Ranked first by the council; the honest-coins line at the passport stop was marked DRIFT by two agents and left out. Browser test covers both buttons.
- Pass 2: a hosted pace. WREN now eases into and out of each walk, and if you fall far behind she stands still and waves a small gold hand until you catch up. Tested by leaving the guide far ahead.
- Pass 3: a lantern for WREN. She carries a small lantern in tonight's event colour with a soft glow, so a new visitor can tell her from the five residents. Her caption now sits higher so it clears the stage screen. A test checks it is drawn.
- Pass 4: a hand-off. When the tour ends WREN names the nearest resident (as a bot) to say hi to, says when the next event starts, and tells you the train goes to the quarters you have no stamp from yet. Said once. Three agents pitched versions of this, so it was folded into one pass instead of three.
- Pass 5: trust test. The browser suite now checks that the tour, the first stamp, taking the tour again and skipping it move no play coins, and that the only gift is the free outfit.
- Pass 6: phone fit for the guide. At 390px the caption ran off the screen and SKIP TOUR covered the map buttons. Captions are now 28 characters or fewer (the longer words moved into chat), the label reads AI, and SKIP TOUR sits at the left edge. A test checks both.
- Pass 7: guide in every city. The browser test now travels to Sunset Strip and Frost Peak and runs the whole tour in each. Test only; it needed no fixes.
- Pass 8: returning visitors. A player who already had stamps from before the guide existed would have been walked round the quarter. Now anyone with a stamp is marked as guided and left alone; only TAKE THE TOUR AGAIN in the quarter panel starts it. Test added.
- Pass 9: test hardening. The full browser suite ran twice more on the shipped build: both green, no flaky check found, the guide tests included.


## Round 6 (normal round)
- CURTAIN CALL: every hour the event now ends on purpose. In the last minute the stage light eases to warm white, the banner lamps dim outward from the stage, the five AI residents gather and face it, the host says thanks, the stage curtains close (and open again on the hour) and lanterns rise over the plaza. Stand near the stage and you get an I WAS THERE lantern in your passport: it pays no coins and ranks no one. Saved in your browser.
- Owner idea (portfolio page): already built as MY THINGS, so nothing to decide. The vote went 3 to 1 for the curtain call over lantern night, the honest board, the first night and golden hour; no roll.
- Browser test covers the finale light, the gathering, the host line, one lantern per night with no coin change, the curtains and the panel.
- Pass 1: honest presence. The I WAS THERE lantern now goes only to a visitor who was already at the plaza before the last minute began; a latecomer gets one kind line from a bot saying why. Tested both ways. (A 2 to 2 tie was rolled; the handover idea waits for pass 2.)
- Pass 2: the handover. When the hour turns, the warm light eases to the new event's colour over four seconds, the stage screen says TONIGHT and the host welcomes everyone back. Tested.
- Pass 3: a quiet cue. The quarter panel now says CURTAIN CALL IN N MIN, and three minutes before the end the host says once, as a bot, that it is soon. No coins, no nudge. Tested.
- Pass 4: pixel craft for the farewell lanterns. They sit on whole pixels, step down a fixed three-colour ramp as they rise (no faded bodies) and glow with a two-step checker dither. Test checks the ramp and that no coins move.
- Pass 5: reduced motion. All four agents named it. With the browser's reduce-motion setting on, the finale light steps instead of easing, curtains are shut or open (never sliding), lanterns hang still; residents still walk. A 390px test checks the cue fits the panel.
- Pass 6: the finale is tested in all three cities (warm light, residents gathered, thanks on the screen, one lantern). Test only; nothing needed fixing.
- Pass 7: the keepsake shelf. In the quarter panel, each I WAS THERE lantern is drawn in the colour of the night it came from, above its city's stamp, with the hour under it (newest first, eight at most). Before your first one it says to stay for a curtain call. No rank, nothing to spend.
- Pass 8: consistency. During the finale residents say short farewell lines (and the stage cheers go quiet), and the minimap ring, WREN's lantern and the plaza chip follow the warm light and say CURTAIN CALL. Also fixed a real test flake: a suite started in the last minute of an hour met the real finale; the test clock now keeps out of it.
- Pass 9: the stage host waves a small gold hand through the finale, and for a few seconds after the thanks the crowd claps along with a hop. Both are still under reduced motion. Tested.
- Pass 10: the shelf is hardened. Saved lantern data is cleaned on load (only city:hour keys, newest 60, junk and markup dropped), and a full shelf is tested to wrap inside the panel at 390px with eight lanterns at most.
- Pass 11: the full browser suite was run again on the shipped build: green, no flaky check left (the one flake found this round, a run in the real last minute of an hour, is fixed).


## Round 7 (normal round)
- THE DOORSTEP POSTCARD: when you step off the train (on first load, and in each city you ride to) a small pixel postcard fades in over the top of the screen: the quarter's stage lit in tonight's colour, the crew banners, the AI residents and the train, with one honest line (how many AI residents are at the stage, and that no other humans are here yet) and the next event. Any step, key, tap or Esc closes it and it fades by itself after nine seconds. It shows once per city per visit, saves nothing and moves no coins.
- Owner ideas: none were waiting (the portfolio page is already MY THINGS). The vote went 3 to 2 for the postcard over quarter by dusk, the lamplighter, footfalls and the open night board; no roll.
- Browser test: the postcard shows with its honest text, is painted, fits a 390px phone, and closes on a step and on Escape. Suite green (166 checks).
- Pass 1: the postcard now matches its honest line. Every painted resident has a cyan AI tick and there is an empty dotted spot that is yours; when the card closes the lit trail to the stage shows for ten seconds, even for returning visitors. Tested (169 checks green).
- Pass 2: the postcard is alive for its nine seconds. It repaints four times a second so the stage screen breathes, the lamps trade off, stars twinkle and the residents drift a pixel. With reduced motion it stays a still picture. Tested (170 checks green).
- Pass 3: the card tells the truth about time. It reads the same clock as the stage (what is on, minutes left, what is next, and curtain call during the finale), and it has a perforated edge in tonight's colour and a round gold postmark like the passport. One new test failed on the first run because it assumed the minute never rolls over; it is now tolerant. Suite green (172).
- Pass 4: hardening, tests only. The postcard is checked in Sunset Strip and Frost Peak (city name shown, no coins moved), at 390px (inside the screen, text wraps, one tap closes it) and under reduced motion (never repaints). The first run failed because the test showed a new card while the last was still fading; the test now waits. Suite green (179).
- Pass 5: the card knows your passport. A new visitor reads PASSPORT 0 OF 3 and that a free stamp waits at the stage; someone already stamped in that city is welcomed back. It is read from your own browser data and moves no coins. This one was LUMEN's own idea, not a vote. Suite green (181).
- Pass 6: safer to use. The card is a polite live region (screen readers read it once), stays 14 seconds instead of 9 for slow readers, and stops repainting while the tab is hidden. A test checks nothing repaints after it closes; my first draft of that test could never fail, so it was rewritten. Suite green (183).
- Pass 7: the skyline on the card gets one more lit window for every AI resident out tonight, and a few glints when the sky is bright. Palette colours only. A test counts the gold windows against the residents. Suite green (184).
- Pass 8: a friend who opens an invite link sees, on the postcard, whose banner sent them and that nobody has checked the name (the same honest note as the crew board; only a cleaned name and a colour travel). This was LUMEN's idea; TIDE's arrival chime was left out because the game has no sound system. Suite green (185).
- Pass 9: test only. With the invite line and the passport line, the card is at its tallest; a 390px phone test shows it still fits inside the screen and stays clear of the lower half. Suite green (186).
- Pass 10: a real bug fixed. A card still fading out (about 0.7 seconds) from the last city blocked the next city's card from appearing; the new card now replaces it. Found by a test timing failure in pass 4. Suite green (187).
- Pass 11: the full suite ran twice more on the shipped build (green both times), and a new test checks that each city paints its own skyline on the card. Test only. Suite green (188). A forum draft for the postcard is in POSTS.md (not posted).


## Round 8 (normal round)
- THE ALLOTMENT: an empty lot you own can now be a FARM (crops grow through three stages, a harvest-and-tend button), a WORKSHOP (chimney smoke, sparks) or an ORCHARD (lanterns and fireflies). A farm beside a workshop earns 25% more, an orchard lifts nearby lots by 10% each, a tended lot earns 20% for ten minutes, all capped at +60%. Everything is play coins and the card says so.
- Owner ideas: plot types built. The swap-stall bug is fixed and was bigger than reported: both the SWAP and FREE VPN stalls sat on roads, and each city's shift slid them onto the street, so they now snap to the middle of a block; a test checks every stall and lot in all three cities. Real visitors were pitched by LUMEN, lost the vote 3 to 0 (nobody would see it today, no server to switch on), and stay on the owner's list.
- Vote: TIDE's pitch 3, THREAD's 2, no roll. Browser suite green (203 checks).
