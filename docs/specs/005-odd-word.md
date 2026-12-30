# 005 – Add Odd Word

Status: todo

## Goal

Add Odd Word to the offline game picker and landing page. One player gets a different word and has to work out whether theirs is the one that differs.

## Decision before implementation

If the maintainer chooses to add Odd Word, confirm this variant when giving the go-ahead. The proposal is **4–10 players** (default 6), no moderator, and a private card that gives each player only their own word. Use one vote after the clue round. A tie for most votes favors the player with the different word, and there is no final word guess.

## Scope

### Setup and deal

Before dealing, show that one player gets a different word and the other players share a word. Keep the pair hidden. Deal to everyone seated using the bundled pairs below.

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

### At the table

At **Ready to play**, ask everyone to give one clue in seat order without saying or spelling their own word. After the last clue, discuss who might have the different word. On a shared count, everyone points at one other player. Count the votes aloud.

The players with the shared word win if the player with the different word gets more votes than anyone else. The player with the different word wins if someone else leads or if two or more players tie for the lead. Once the group has counted the votes, use the protected review to identify the player with the different word and show both words with their recipients. The group handles clues, discussion and voting at the table.

## How to verify

- [ ] Check that the landing page lists Odd Word and the picker shows 4–10 players and no moderator. Selecting it defaults to six seats when there is no saved setup.
- [ ] Check every allowed count and reject 3 and 11. Force a four-seat deal with three Canoes and one Kayak. Reverse the coin outcome and verify three Kayaks and one Canoe.
- [ ] Compare both kinds of private reveal, including screen reader output. Only the player identifier and word may differ. Neither word appears on handoff or Ready to play.
- [ ] With seat 3 holding Kayak, walk through three vote outcomes: seat 3 leads, a Canoe player leads, and seat 3 ties a Canoe player for the lead. The Canoe players win only in the first case. Check that the existing protected review reveals the correct seat and each player's word.
- [ ] After caching, deal in airplane mode. Hiding and resuming an interrupted card preserves its word. Starting a new game draws the pair, shared word and seat afresh. Repeats are allowed. Reloading clears the deal.
