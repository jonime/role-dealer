# Role Dealer specifications

## Recommended next steps

The current six games are ready for a [first group playtest](008-first-playtest.md). The analytics rollout can wait until after game night.

1. **Before game night**, open Setup online on the phone you will pass around. If using the installed app, launch it from its icon. Apply any available update, then [check that Setup reopens offline](../../README.md#play-offline).
2. **At the table**, let someone else run two rounds. Use the [round notes](008-first-playtest.md#round-notes) to capture where people needed help and whether they could redeal on their own.
3. **After the session**, address any exposed roles or lost deals first. Repeat the affected step on the same phone. If the handoffs went smoothly, use the organizer’s feedback to choose the next picker change.

| What the group struggled with | Suggested follow-up |
| --- | --- |
| Finding a title | Check whether players looked for The Resistance under T or R in the [alphabetical list](009-sort-games.md). |
| Finding a game for their group size | Check whether players noticed the [seat ranges](010-game-player-counts.md) in the picker. |
| Counting the moderator as a seated player | Check whether players understood the [moderator labels](011-moderator-labels.md) and setup note. |
| Finding a game they wanted to play | Use the proposed rules in [Odd Word](005-odd-word.md#decision-before-implementation) or [Wink Murder](006-wink-murder.md#decision-before-implementation) to decide whether to add either game. |

**Separate rollout work.** Keep analytics disabled while the [GoatCounter checks](007-goatcounter-analytics.md#how-to-verify) are pending. Verify dashboard counts, free-plan limits and retention, test an installed app offline at both deployment paths, and record the maintainer’s consent decision before enabling collection.

## Backlog

See [how to add a spec](../development.md#planning-work). Small changes can go straight to a PR. Use [GitHub Issues](https://github.com/jonime/role-dealer/issues/new/choose) for public bug reports.

Specs 005 and 006 describe proposed variants. Wait for the maintainer to confirm the rules and choose the game before picking up either spec for implementation.

| # | Spec | Work | Status |
| --- | --- | --- | --- |
| 003 | [Add Spyfall](003-spyfall.md) | Implementation | done |
| 004 | [Add Mafia](004-mafia.md) | Implementation | done |
| 005 | [Add Odd Word](005-odd-word.md) | Implementation | todo |
| 006 | [Add Wink Murder](006-wink-murder.md) | Implementation | todo |
| 007 | [Count app opens and deals with GoatCounter](007-goatcounter-analytics.md) | Implementation | in-progress |
| 008 | [First group playtest](008-first-playtest.md) | Playtest | todo |
| 009 | [Sort games alphabetically](009-sort-games.md) | Implementation | done |
| 010 | [Show player counts in the game picker](010-game-player-counts.md) | Implementation | done |
| 011 | [Identify games that need a moderator](011-moderator-labels.md) | Implementation | done |
| 012 | [Multilingual support and language analytics](012-language-support.md) | Implementation | in-progress |
| 013 | [Help game hosts find Role Dealer](013-search-discovery.md) | Implementation | in-progress |

## Game rules and app requirements

- [Avalon](../avalon.md) covers supported roles, player counts, and what each role sees.
- [The Resistance](../resistance.md) covers team composition and private knowledge.
- [Secret Hitler](../secret-hitler.md) covers role counts and who recognizes whom at each player count.
- [Werewolf](../werewolf.md) covers fixed role counts, private reveals and the moderator handoff.
- [Core app requirements (RD-01–RD-15)](../plan.md#4-functional-specification) cover dealing, private reveals, saved preferences, and offline behavior. The [original plan](../plan.md) also contains the MVP design and validation record.
