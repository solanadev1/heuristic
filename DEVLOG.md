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

