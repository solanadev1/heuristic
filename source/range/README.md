# The range

A red team vs blue team sandbox for stolen money. Fake token, local chain, no network.
All you need is Node.

    node play.js     play one round in the terminal
    node watch.js    play one round, then watch it in the war room
    node test.js     check the chain's rules

`watch.js` needs `heuristic.html` in the folder above this one, and writes `watch.html` here.

## Play

- `red.js`: you hold the stolen vault key. Get the money to the exit.
- `blue.js`: trace the money and ask the issuer to freeze it, before it gets there.

Edit either file and run it again. The rules of a round are at the top of `play.js`.

## Rules the chain enforces

- You can only move money from a wallet whose key you hold.
- A frozen wallet cannot send.
- Only the issuer can freeze, and only the referee holds the issuer's key.
- Altering the history breaks the replay.

Bot files run as ordinary programs on your computer. Read someone else's bot before you run it.
