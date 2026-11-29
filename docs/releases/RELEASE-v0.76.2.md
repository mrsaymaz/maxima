# solMaxima 0.76.2 · One Ulti rule

Mr. Saymaz's games now share one rule for sending Ulti points to the English League: **at least 55% right first
time on Relaxed, 65% on Challenge**. Before this release solMaxima sent Ulti for every won guardian fight.

## How it works here

- Each area keeps a first-try tally across its chapters (`ulti: { first, total }` on the expedition). Every
  finished item counts toward `total`; it counts toward `first` only if it was not missed, which also covers
  items looked up elsewhere (`fair-play.js`, 0.76.1).
- When the guardian is beaten (`b.tough`), `ultiCheck` compares the tally with the rule for the save's mode. If
  it passes, the win is claimed as before. If not, nothing is claimed and the Ulti banner says why, for example
  "Ulti points need 55% right first time (you got 48%). Try again for your team!".
- An area started before 0.76.2 has no tally and is claimed as before.
- `docs/ULTI_INTEGRATION.md` describes the rule; `tests/arena-replay-074.test.mjs` checks the wiring.
