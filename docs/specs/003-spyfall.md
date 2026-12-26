# 003 – Add Spyfall

Status: done

## Goal

Add Spyfall to the offline game picker and landing page.

This location-only variant comes from [issue #36](https://github.com/jonime/role-dealer/issues/36). One phone can deal the round offline because everyone can consult the same public list of possible locations.

## Scope

### Setup and deal

Choose **4–8 players** (default 6). Show one Spy and the remaining players as Locals. There is no moderator, second spy or occupation assignment.

Bundle this original list with the app. Show it in the same order on Setup and Ready to play, with no selection marker or automatic scrolling.

| | | |
| --- | --- | --- |
| Alpaca farm | Bicycle workshop | Butterfly garden |
| Candle studio | Chess café | Community orchard |
| Fossil dig | Glassblowing studio | Ice maze |
| Kite festival | Lighthouse | Model train exhibition |
| Pottery class | Puppet theatre | Rooftop greenhouse |
| Skate park | Stargazing camp | Whale watching boat |

Draw one location uniformly per deal, independently of the shuffled Spy seat. Use the [standard private handoff](../plan.md#4-functional-specification).

- **Local** sees “Local” and the exact location shared by all Locals.
- **Spy** sees “Spy” and a prompt to work out the location. Omit the location and any hints about it.
- Nobody sees another player's identity or assignment during the pass.

### At the table

Players ask each other questions about the setting. The Spy tries to guess it while Locals try to identify the Spy. The group handles timing, accusations and guesses aloud. After the round, the protected review shows the location once and identifies the Spy and Locals by seat.

## How to verify

- [x] Test every supported count and reject 3 and 9. With six players, force seat 3 to be the Spy and Lighthouse to be the location. Exactly five private cards show Lighthouse. Seat 3 has no location in visible or accessible text.
- [x] In Chromium offline mode after caching, compare the public list before and after the deal. All 18 entries are identical across both screens regardless of the draw.
- [x] Interrupt a Local's reveal. The card hides and reopening it returns the same location. Redealing draws both secrets afresh, allowing repeats. Reloading restores neither.

A physical-phone airplane mode check is pending for release. See the [manual release checks](../plan.md#manual-release-checks).
