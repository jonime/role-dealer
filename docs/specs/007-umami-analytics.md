# 007 – Count app opens and deals with Umami

Status: in-progress

## Goal

Use the private Umami Cloud dashboard to see how often people open Role Dealer, how many times they successfully deal roles and which games they deal. Keep GitHub Pages and the [offline and privacy requirements](../plan.md#4-functional-specification). This proposes a narrow exception to the original MVP exclusion of analytics.

## Scope

Send one page view per document load of the landing page (`/`), play app (`/play/`) and Privacy page (`/privacy/`). Count reloads and installed launches that load a new document. Skip the landing page view when the installed app redirects straight to Play. Use the Pages report for views by path.

Send these custom events from the play app. Use separate deal event names so the basic Events report can show game counts without custom properties.

| Event | Count once when |
| --- | --- |
| `app_open` | The play app first renders Setup on a fresh page load, including reloads and installed app launches that load a new document. |
| `deal_<game-id>` | A successful deal starts the first private handoff. Each successful redeal counts again. |

Use the [registered game ID](../../src/games/registry.ts). Current events are `deal_avalon`, `deal_resistance`, `deal_secret-hitler`, `deal_werewolf`, `deal_spyfall` and `deal_mafia`. Never derive event names from user input.

Resuming an existing app, returning to Setup, changing games, invalid submissions, failed shuffles, reveals and reviews emit nothing. Send page views explicitly from the three page entry points.

For the selected date range, read event occurrences in Umami. Sum only `deal_*` counts for total deals and compare individual counts for popularity. These are estimates of online activity. One phone can serve a whole group, and a deal says nothing about whether the group finished playing.

### Privacy and rollout

- Enable only on the configured production site. Missing configuration, development, previews and automated tests must send nothing to production. Keep dashboard credentials out of the app.
- Send no event properties, player names, player counts, role settings, assignments, reveal state or persistent identifiers. Use fixed page paths and omit query strings, fragments and referrers. Avoid giving third-party scripts access to game state or saved names.
- Use no analytics cookies or device storage. Respect Do Not Track. Drop offline, blocked and failed events without waiting, retrying or replaying them. Never cache analytics requests or interfere with dealing, private reveals or app updates.
- Before enabling, verify [free plan limits and retention](https://umami.is/pricing) and confirm event reporting works without payment. Leave collection off if a paid plan is required.
- Review [Umami’s data handling](https://umami.is/docs/data-privacy), including IP processing, session identification and browser metadata. Document what the provider receives on the [Privacy page](../../privacy/index.html), linked from the landing page and Setup. Confirm whether consent is required where the app operates. Cookieless collection alone does not settle this. If consent is required or unclear, leave analytics off pending a maintainer decision.

The app posts directly to the Umami Cloud collector. Page views send the fixed page path without an event name. Custom events send the fixed `/play/` path and their event name. The app reads no analytics response and runs no third-party script. Umami receives the network IP address and browser user agent. Its collector uses them for location and device classification and for deriving a session identifier. The app supplies no visitor ID and ignores the session token returned by the collector.

The Pages build leaves collection off by default. After the rollout checks pass, set the GitHub Actions repository variables `ROLE_DEALER_UMAMI_WEBSITE_ID` to the public website ID and `ROLE_DEALER_ANALYTICS_ENABLED` to `true`, then run the Pages workflow. The app only sends from `https://roledealer.app`. To turn it off, remove the enable variable and rebuild. Installed apps receive the change through the usual app update.

## How to verify

- [ ] In an isolated test site, visit the landing page, open the app, and deal Avalon twice and Werewolf once. Visit Privacy. Verify one view for each path, one open, two Avalon deals and one Werewolf deal in the dashboard. Reload the play app and verify its page views and opens increase.
- [x] Cover every registered game and the excluded actions above in automated tests using a fake collector. Force a deal failure and verify no event.
- [x] Inspect requests and storage with distinctive test names and URL parameters. Check the privacy limits above and verify zero analytics requests with tracking disabled or Do Not Track enabled.
- [ ] At both `/` and `/role-dealer/` deployment bases, block or delay Umami and complete a deal. Repeat offline after caching, reconnect and verify no queued events. Check saved settings, private handoffs and installed app updates still work.

The [analytics browser test](../../tests/analytics.spec.ts) checks rejected requests, a delayed response, offline deals and reconnection with a fake collector. The existing browser suite covers cached navigation, offline deals, saved settings and installed app updates. A full cached-offline check on an analytics-enabled installation remains part of rollout.

Pending rollout checks include the isolated Umami Cloud dashboard, current free-plan limits and retention, and the maintainer’s consent decision. Keep the Pages enable variable unset while those checks are pending.
