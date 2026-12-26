# 005 – Add Odd Word

Status: todo

## Goal

Add Odd Word to the offline game picker and landing page. Confirm the proposed player counts and private information below with the maintainer before implementation.

Proposed word game for **4–10 players** (default 6). One player gets a different word. Even that player should have to infer which word is in the minority.

## Scope

### Setup and deal

Show the public split as one different word and one shared word for the remaining seats. Keep the words hidden. No moderator or player-supplied prompt is needed.

Bundle these pairs offline. Each row contains two related, distinct words.

| A | B |
| --- | --- |
| Canoe | Kayak |
| Muffin | Cupcake |
| Thunder | Lightning |
| Violin | Cello |
| Castle | Palace |
| Glacier | Iceberg |
| Bee | Wasp |
| Pillow | Cushion |
| Tunnel | Bridge |
| Backpack | Suitcase |
| Pancake | Waffle |
| Compass | Map |

Choose a pair uniformly, flip a fair coin to decide which word is shared, and independently shuffle the single different assignment among all seats. Make these choices once per deal.

### Private reveal and play

Use the [standard private handoff](../plan.md#4-functional-specification). Every card shows the player's name or seat, **Your word**, and only their assigned word. Use identical styling and accessible labels. Omit team, role, pair position, the other word and all other players' details.

At **Ready to play**, ask everyone to give one clue in seat order without saying their word. The group discusses and votes aloud for the player with the different word. After voting, the protected review identifies that seat and shows both words with their recipients.

## How to verify

- [ ] Check every allowed count and reject 3 and 11. Force a four-seat deal with three Canoes and one Kayak. Reverse the coin outcome and verify three Kayaks and one Canoe.
- [ ] Compare both kinds of private reveal, including screen reader output. Only the player identifier and word may differ. Neither word appears on handoff or Ready to play.
- [ ] After caching, deal in airplane mode. Hiding and resuming an interrupted card preserves its word. Starting a new game redraws the pair, direction and seat. Reloading clears all three.
