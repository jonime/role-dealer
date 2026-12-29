# 004 – Add Mafia

Status: done

## Goal

Add Mafia to the offline game picker and landing page with the approved player counts and private reveals below.

This moderator-led variant from [issue #36](https://github.com/jonime/role-dealer/issues/36) follows the [Werewolf handoff](../werewolf.md) and adds a Detective who investigates and a Doctor who can prevent an elimination.

## Scope

### Setup and deal

Count seated players only. Require **one additional moderator** who receives no card. Default to eight seats. Display the fixed composition and the moderator requirement before dealing.

| Seats | Mafia | Detective | Doctor | Citizens | People needed |
| --- | --- | --- | --- | --- | --- |
| 8 | 2 | 1 | 1 | 4 | 9 |
| 9 | 2 | 1 | 1 | 5 | 10 |
| 10 | 2 | 1 | 1 | 6 | 11 |

Shuffle one role per seat. Each [private reveal](../plan.md#4-functional-specification) shows the player's role, team and a short role reminder. Mafia belong to the Mafia team. The Detective, Doctor and Citizens belong to Town. Neither Mafia member sees their partner on the phone.

### Moderator handoff

At **Ready to play**, put the phone aside. Everyone except the moderator closes their eyes. The moderator wakes each group separately and has them close their eyes again before waking the next.

1. The Mafia recognize one another and silently choose one Town player to target.
2. The Doctor points to one other living player to protect that night.
3. The Detective points to one other living player. The moderator silently indicates whether that player is Mafia.

The moderator learns the special roles during the first night and treats everyone else as Citizens. If the counts disagree, stop and redeal. At dawn the target survives if protected. The moderator runs discussion, votes, subsequent nights and victory checks. No moderator screen or action log is needed. Reserve the protected all-role review for the end.

## How to verify

- [x] Verify each table row and reject 7 or 11 seats. With nine people and eight seats, the last handoff is 8 of 8.
- [x] Force Mafia into seats 1 and 8. Neither card identifies the other. The Detective sees no investigation result and the Doctor sees no target.
- [x] Complete the pass in Chromium offline mode after caching. Interrupt a reveal and confirm it hides without advancing. Ready to play exposes no assignments. Review confirms all eight seats, and reload clears the deal.

A physical-phone airplane mode check is pending for release. See the [manual release checks](../plan.md#manual-release-checks).
