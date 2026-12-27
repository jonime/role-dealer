# 009 – Sort games alphabetically

Status: todo

## Goal

Help players find the same game in the same place on Setup, the [landing page](../../index.html) and the [supported games list](../../README.md#supported-games).

## Scope

Sort by the full English title, ignoring case. The proposed order puts **The Resistance** under T because that matches the displayed title. The maintainer can choose R if players look there during the [playtest](008-first-playtest.md).

1. Avalon
2. Mafia
3. Secret Hitler
4. Spyfall
5. The Resistance
6. Werewolf

Sort a copy of the game list for display using the title alone. Keep IDs, saved selections and the first-run default independent of display order. Keep each landing page description and link with its title. Retain the static list for visitors without JavaScript.

## How to verify

- [ ] Compare the Setup options and landing page headings against the order above in browser tests. Check the README matches. Include each supported game once.
- [ ] With empty preferences, Setup opens on Avalon. With Mafia saved, reopen offline and confirm Mafia, the player count and names are restored.
- [ ] Check that adding a title before Avalon in a test list changes the display order while the first-run default stays Avalon.
