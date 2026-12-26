# 006 – Add Wink Murder

Status: todo

## Goal

Add Wink Murder to the offline game picker and landing page. Confirm the proposed player counts and private information below with the maintainer before implementation.

Proposed single-Murderer variant for **5–10 players** (default 6). Everyone plays. No moderator, Detective or additional equipment is required.

## Scope

### Setup and deal

Show one Murderer and the remaining players as Bystanders. Shuffle one Murderer among all seats with equal probability. Use the [standard private handoff](../plan.md#4-functional-specification).

| Private role | Instruction |
| --- | --- |
| Murderer | Catch another player's eye and wink without being spotted. |
| Bystander | Watch for the Murderer. If winked at, wait a few seconds and announce you're out. |

Show only the current player's name or seat, role and corresponding instruction. Bystanders learn no other identities. The Murderer gets no target list.

### At the table

At **Ready to play**, ask players to sit where everyone can see each other and put the phone aside. An active Bystander can accuse one player aloud. The Bystanders win if the accusation is correct. A mistaken accuser is out. The Murderer wins when only one Bystander remains. The group tracks eliminations and resolves accusations without the phone.

After the round, use the protected all-role review to confirm the Murderer's identity. It shows the original assignments regardless of who was eliminated.

## How to verify

- [ ] Check every count from 5 through 10 and reject 4 and 11. At the endpoints, verify exactly four and nine Bystanders respectively.
- [ ] Force the Murderer into the first and then the last seat. Only that seat receives the wink instruction. No handoff or Ready to play screen identifies the Murderer.
- [ ] After caching, complete a pass offline. Backgrounding hides a card without advancing. Hiding the final card leads directly to Ready to play. Redealing reshuffles all seats and reloading clears the deal.
