# 013 – Help game hosts find Role Dealer

Status: in-progress

## Goal

Help someone searching for “Avalon role randomizer” or “deal Werewolf roles on one phone” decide whether the app works for tonight’s group. These are example searches.

Check indexing first, improve the homepage, then try one listing where hosts already look for game aids. A listing can reach groups directly even if few people search for a role dealer.

## What we know

Before this change, the [homepage](../../index.html) shipped a title, description, canonical URL, social preview, six game names and a Setup link in static HTML. Half the cards omitted player counts. Several explained how to win without saying what the app deals. [Setup](../../play/index.html) needed JavaScript and used “Role Dealer” as its title. The README sends players directly there.

In the Search Console indexed report supplied on December 30, 2026, Google selected `https://roledealer.app/` as the canonical, matching the page’s declared canonical. Googlebot Smartphone last crawled it on December 27, 2026. The fetch succeeded, crawling and indexing were allowed, and the page was indexed.

The December 30 Search Console export used Web search and the Last 28 days preset. The Pages table showed 1 click and 8 impressions for the exact homepage URL, its only row. The available chart dates were December 23–28, 2026. Both visible query rows were branded, with 0 clicks and 4 impressions combined. No other queries were visible. The remaining 1 click and 4 impressions had no visible query attribution. The query breakdown is property-wide because the export had no page filter.

The December 30, 2026 [Search Console live test](https://search.google.com/search-console) returned HTTP 200 and reported that the homepage was available to Google and could be indexed. The tested HTML contained the homepage canonical, the Setup link, and all six game names. Search Console reported one of seven page resources failed to load and listed one JavaScript console message. The details were unavailable in the supplied report.

For the post-recrawl comparison, use the exact homepage URL and separate visible queries containing “Role Dealer” or “roledealer” from other visible queries. Mark unavailable history as unknown.

## Scope

Keep the current headline and **Start playing** link near the top. Proposed copy for maintainer review:

- **Title** — Role Dealer – Random role generator for social deduction games
- **Description** — Deal secret roles for Avalon, Werewolf, Mafia and more on one phone. Pass it around for private reveals. Works offline after you open Setup online.
- **How it works** — Choose a game and player count. Use names or seat numbers. Each player checks their role privately, then taps **Hide & pass**. Play the rest at the table.

Keep the cards short and preserve official links. Answer the setup question for each game using the [picker ranges](010-game-player-counts.md) and [moderator rules](011-moderator-labels.md).

| Game | What a host should learn |
| --- | --- |
| [Avalon](../avalon.md) | 5–10 players. Choose a preset or customize optional roles. |
| [Mafia](004-mafia.md) | 8–10 seated players plus a moderator. Deal Town and Mafia roles privately. |
| [Secret Hitler](../secret-hitler.md) | 5–10 players. Each player sees only the identities allowed at that count. |
| [Spyfall](003-spyfall.md) | 4–8 players. Deal one Spy and a shared location for Locals. No occupations. |
| [The Resistance](../resistance.md) | 5–10 players. Assign Resistance members and Spies and show Spies their teammates. |
| [Werewolf](../werewolf.md) | 8–10 seated players plus a moderator. The moderator gets no role and runs the night in person. |

Give Setup a distinct title (“Deal roles – Role Dealer”), description and self-canonical at https://roledealer.app/play/. Keep the README shortcut and installed launch behavior. Use the homepage for discovery links. Leave Privacy alone. With three linked pages, defer a [sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview) unless discovery proves difficult. Avoid six near-identical game pages.

## Listing experiment

After the search review below, ask the maintainer to pick one placement. Check current rules and existing entries first. No outreach or submission is authorized by this spec.

1. Prefer a permitted player-aid link on [BoardGameGeek’s Avalon page](https://boardgamegeek.com/boardgame/128882/the-resistance-avalon). Hosts choosing optional roles have a specific reason to try it.
2. If that placement is unavailable, try a local tabletop club’s game-night resource page. Lead with the six games and offline setup. Skip bulk directories and paid backlinks.

Suggested wording for the first option — “I maintain [Role Dealer](https://roledealer.app/), an unofficial tool for dealing Avalon roles to 5–10 players. Choose a preset or pick optional characters, then pass one phone around for private reveals.”

Record the placement URL, date and any publisher-reported clicks. After four weeks, repeat only if a host reports using it for a deal or the publisher shows relevant engagement worth following up. Without either signal, mark the result inconclusive. [Analytics](007-goatcounter-analytics.md) stays disabled pending its own review. The [current counters](../../src/analytics.ts) omit referrers and query strings, so aggregate deals cannot be attributed to a listing.

## How to verify

- [x] Extend [landing tests](../../tests/landing.spec.ts) to check titles, descriptions, canonicals, all six ranges and moderator wording. With JavaScript off at 320 px, verify the instructions and links fit and Setup resolves under both `/` and `/role-dealer/`.
- [x] Run the [app and browser checks](../development.md#check-a-change) at both base paths. Verified the manifest starts at Setup and used Chromium to exercise standalone launch, offline navigation, updates, and saved Setup.
- [x] Before deploying, confirm the live homepage returned HTTP 200.
- [ ] After deployment, inspect both URLs again and request indexing for changed pages. Check whether the homepage resource failure and console message recur. Record the first confirmed recrawl date.
- [ ] Compare 28 complete days after recrawl with the baseline before starting outreach. If game-specific impressions recur but clicks stay low, check the displayed title, position and query fit. Consider one guide only if hosts need more detail, such as valid Avalon combinations by count. If impressions remain scarce despite indexing, prioritize the listing trial. Report sparse data and avoid claiming causation.
