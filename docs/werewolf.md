# Werewolf setup

Role Dealer’s [approved setup](https://github.com/jonime/role-dealer/issues/35) adapts [Andrew Plotkin’s Werewolf](https://www.eblong.com/zarf/werewolf.html) for one phone. The phone deals roles. A human moderator runs the game.

## Who gets a role?

Count only the seated players. One additional person moderates and receives no role. For example, nine people can play with eight seats and one moderator.

| Players | Werewolves | Seer | Villagers | People including moderator |
| --- | --- | --- | --- | --- |
| 8 | 2 | 1 | 5 | 9 |
| 9 | 2 | 1 | 6 | 10 |
| 10 | 2 | 1 | 7 | 11 |

Show the composition publicly. Deal exactly one role per seat. Only these three combinations are supported. There are no center cards, optional roles or role changes.

## What does each player see?

At every player count, each private reveal shows the player's own role, team and a short role reminder. Werewolves belong to the wolf team. The Seer and Villagers belong to the village team. Even Werewolves see no other player’s identity on the phone.

Use the [standard private handoff](plan.md#4-functional-specification). After the last player hides their role, put the phone aside at **Ready to play**. Save the existing all-role review for the end of the game. There is no separate moderator view.

## How does the moderator learn the roles?

1. Everyone except the moderator closes their eyes. The moderator wakes the two Werewolves. They recognize each other and silently agree on a victim, then close their eyes.
2. The moderator wakes the Seer. The Seer points to one other player. The moderator silently indicates whether that player is a Werewolf. The Seer closes their eyes.
3. The moderator now knows the special roles. Everyone else is a Villager. If the number of wolves or Seers is wrong, stop and redeal privately.
4. At dawn the moderator announces the victim and their role. The moderator handles discussion, voting, death announcements, later nights and victory checks.

No physical cards are required. The moderator can keep private notes. The app records no night actions and cannot restore a deal after a reload.
