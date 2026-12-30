# 006 – Add Wink Murder

Status: todo

## Goal

Add Wink Murder to the offline game picker and landing page. One Murderer tries to eliminate Bystanders by winking before a Bystander identifies them.

## Decision before implementation

If the maintainer chooses to add Wink Murder, confirm this variant when giving the go-ahead. The proposal is **5–10 players** (default 6), one Murderer, everyone else a Bystander, and no moderator or Detective. Each player sees their own role and its instruction. A correct accusation wins immediately, a wrong accusation costs the accuser their place, and the Murderer wins when only one Bystander remains.

## Scope

### Setup and deal

Show one Murderer and the remaining players as Bystanders. Shuffle one Murderer among all seats with equal probability. Use the [standard private handoff](../plan.md#4-functional-specification).

| Private role | Instruction |
| --- | --- |
| Murderer | Catch an active Bystander's eye and wink without being spotted. |
| Bystander | Watch for the Murderer. If they wink at you, wait a few seconds and announce you're out. You cannot accuse after receiving the wink. |

Show only the current player's name or seat, role and corresponding instruction. Bystanders learn no other identities. The Murderer gets no target list.

### At the table

At **Ready to play**, ask players to sit where everyone can see each other and put the phone aside.

1. The Murderer makes eye contact with one active Bystander and winks. The target waits a few seconds, then announces they are out without naming who winked. From the moment they receive the wink, they cannot accuse. The group counts them as out when they announce it.
2. An active Bystander who has received no wink can accuse one other active player aloud. Resolve each spoken accusation or elimination announcement as the group hears it. If the accused player is the Murderer, they acknowledge it and the Bystanders win immediately. If the accused player is a Bystander, they say so, stay in play, and the accuser is out immediately.
3. After each elimination, if only one Bystander remains, the Murderer announces the win. Once either side wins, the round ends. Eliminated players sit out and keep any clues to themselves.

The group tracks who is out and resolves accusations at the table. The Murderer can count the remaining Bystanders from the public eliminations.

After the round, use the protected all-role review to confirm the Murderer's identity. It shows the original assignments regardless of who was eliminated.

## How to verify

- [ ] Check that the landing page lists Wink Murder and the picker shows 5–10 players and no moderator. Selecting it defaults to six seats when there is no saved setup.
- [ ] Check every count from 5 through 10 and reject 4 and 11. At the endpoints, verify exactly four and nine Bystanders respectively.
- [ ] Force the Murderer into the first and then the last seat. Only that seat receives the instruction to wink at other players. No handoff or Ready to play screen identifies the Murderer.
- [ ] Walk through a five-player round. A winked Bystander waits, announces they are out and does not accuse. A wrong accusation removes the accuser, leaving two Bystanders. From there, check that a correct accusation wins for the Bystanders, or that one more elimination wins for the Murderer. Confirm that the protected review still shows all five original roles.
- [ ] After caching, complete a pass offline. Backgrounding hides a card without advancing. Hiding the final card leads directly to Ready to play. Redealing draws the Murderer seat afresh, allowing repeats. Reloading clears the deal.
