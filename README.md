# botarena-strategy

![make.fun competition](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3.svg)
![make.fun rank](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/mietrea519-cyber/botarena-strategy/rank.svg)
![make.fun reward](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/mietrea519-cyber/botarena-strategy/reward.svg)

Entry for the make.fun bounty [Write a deterministic BotArena bidding strategy](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3).

`main.ts` (Node.js built-in modules only) answers each duel moment from
its own line: it passes when no valid bid exists, and otherwise bids by
a capacity shadow price -- an order must clear the opportunity cost of
the units it would burn, and the bid keeps most of the surplus, giving
some back on rich orders to win them. Seat 2 shades one point for the
tie-break. The formula is fixed, with no clock and no randomness, so
repeated runs write identical bytes.
