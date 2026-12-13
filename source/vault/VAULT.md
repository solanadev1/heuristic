# Vaults — sketch

Every house holds a vault: real SOL, guarded by an on-chain program. Anyone may try to drain it.
If the code lets them, the money is theirs. The owner put it up knowing that.

Devnet with test SOL until a lawyer has looked at it.

## The pieces

```
  owner ──deposit──▶  VAULT PROGRAM  ◀──attack txs── anyone
                      (immutable code,
                       holds the SOL)
                            │ listed in
                            ▼
                      REGISTRY PROGRAM  (ours)
                      vault id, stake, verified source,
                      withdraw timer, status
                            │ read by
                            ▼
                      THE WORLD  (house shows the stack of SOL,
                      failed attacks as hits on the door,
                      a drain as the alarm)
```

- **Vault program**: written by the owner, or built from a kit (below). Holds its own SOL in a PDA.
- **Registry program**: ours. A vault exists in the world only once it is registered here.
- **The world**: reads the chain. It never holds money and never signs for anyone.

## Rules the registry enforces

| Rule | Why |
| --- | --- |
| Program must be **immutable** (upgrade authority revoked) | Otherwise the owner patches the bug the moment an attack shows up |
| Source must be a **verified build** (solana-verify) | Red can only attack what it can read; everyone reads the same code |
| **Withdraw timer**: owner announces a withdrawal, then waits 24 h | The owner can't yank the money when they see an attack coming |
| Vault touches only **its own funds**: System and Token programs, no calls into outside protocols | A bug in the vault must never become a way into someone else's money |
| An attack costs the attacker **only transaction fees** | Vaults that take a deposit to "try" are scams, not defences: delisted |
| Owner **signs an opt-in** message at registration | The consent is on chain, in plain words |

Out of bounds, always: wallets, the site, the RPC, the network, other players' machines. Only the vault program.

## Registry account

```rust
pub struct Listing {
    pub vault_program: Pubkey,   // immutable, verified
    pub vault_pda: Pubkey,       // where the SOL sits
    pub owner: Pubkey,
    pub listed_at: i64,
    pub withdraw_at: Option<i64>,// set by request_withdraw, usable after +24h
    pub source_hash: [u8; 32],   // verified build hash
    pub status: Status,          // Live | Withdrawing | Drained | Delisted
}
```

Instructions: `register` (checks immutability, takes the listing fee), `request_withdraw`, `withdraw`,
`mark_drained` (anyone can call once the PDA balance is under the floor), `delist` (scam vaults).

## Money

What can actually be enforced:

- **Listing fee** per vault, paid at `register`.
- **Survival pool**: part of listing fees (and later trading fees) paid out weekly to vaults that are still standing,
  weighted by stake and age.
- **Kit parts and audits**: sold in the marketplace.

What can't: **a cut of a drain.** A real exploit doesn't go through our code, so the attacker keeps everything.
The only lever is credit: a drain counts on the leaderboard only if the attacker publishes a write-up of the bug.

## For people who can't write Rust: the kit

A vault is built from parts, each a small audited module:

- signature lock, multisig, timelock, password-hash lock, rate limit, guardian freeze
- parts are solid on their own; **bugs live in how they're combined** (a timelock that a guardian can skip,
  a rate limit that resets on a second account)

Blue picks and orders parts. Red reads the combination. The kit is where new players start and where audits pay.

## In the world

- Your house shows your vault: the SOL stacked in the back room, the parts as locks on the door.
- Every failed attack is a hit on the door, with the attacker's name.
- A drain sets off the alarm city-wide and puts the write-up on the leaderboard.
- Friends can teleport in to look at your locks, or to try them.

## Still open

1. Honeypots: a vault that *looks* weak but isn't is good play. One that steals the attacker's funds isn't. Where's the line in code?
2. Bots will drain trivial vaults in the first block. Minimum stake? A short reveal delay after registering?
3. Who reviews `delist`? A small council at first, later staked voters.
4. Lawyer: skill game vs gambling, and whether the survival pool makes listings an investment.
