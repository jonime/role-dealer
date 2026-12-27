# 010 – Show player counts in the game picker

Status: done

## Goal

Let a group see which games fit before selecting one. This can ship independently of [alphabetical sorting](009-sort-games.md).

## Scope

Append the inclusive seat range to each option in the native Game selector on Setup. Read the bounds from each game's existing minPlayers and maxPlayers fields. Keep the title first and the game ID as the option value. Keep the range visible when the selector is closed.

| Game | Expected option before moderator labels |
| --- | --- |
| Avalon | Avalon (5–10) |
| Mafia | Mafia (8–10) |
| Secret Hitler | Secret Hitler (5–10) |
| Spyfall | Spyfall (4–8) |
| The Resistance | The Resistance (5–10) |
| Werewolf | Werewolf (8–10) |

[Moderator labels](011-moderator-labels.md) extend the two affected options. Keep every game selectable. Preserve the existing Player count selector, count adjustment on game changes and shared roster. Leave game names elsewhere unchanged.

## How to verify

- [x] In a browser test, compare each option's accessible text with the expected range. Select it and verify the first and last Player count options match.
- [x] Switch from a ten-player Avalon setup to Spyfall. Confirm the count becomes eight and the two extra names remain available when returning to ten seats.
- [x] On a 320 px wide viewport, check that the longest title and range fit without horizontal scrolling. Check keyboard selection and reopen Setup offline.

Verified in Chromium. The native picker check on physical phones is pending for release. See the [manual release checks](../plan.md#manual-release-checks).
