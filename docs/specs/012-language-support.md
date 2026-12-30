# 012 – Multilingual support and language analytics

Status: in-progress

## Goal

Let a group play in English (`en`) or Finnish (`fi`) on one phone, including offline. Preserve private reveals and saved setups. Use GoatCounter to see which language groups start with and which they explicitly choose.

After four weeks, review usage and feedback to decide whether to add Spanish next. Defer Chinese. Visitor location alone cannot establish language preference.

## Scope

### Choosing a language

Offer an accessible selector on Home, Setup and Privacy. Show **English** and **Suomi** without flags. On load, use a supported choice saved in local storage, then the first supported language in browser preference order (including regional variants such as `fi-FI`), then English.

Save only explicit choices, separately from game preferences. Apply changes immediately without reloading or losing setup inputs. If storage is unavailable, keep the choice for the current page. Update the document’s `lang` attribute. Keep the language fixed from the first handoff through review and redeals until the group returns to Setup.

### Translation coverage

- Translate Home, Privacy, Setup, handoffs, reveals, review, validation, errors, installation instructions, update prompts and accessible labels.
- Cover all six games, including roles, teams, descriptions, options, presets, private knowledge, moderator instructions and every [Spyfall location](003-spyfall.md). Preserve Role Dealer, recognizable game titles and player-entered names. Translate generated player labels.
- Use typed TypeScript dictionaries with English as the reference. Require complete keys and matching parameters at compile time. Translate whole messages so each language can use its own grammar.
- Use stable identifiers for rules, teams, roles, locations and messages. Render translated labels only after determining what each player may see under the [game rules](README.md#game-rules-and-app-requirements).
- Bundle all supported languages for offline switching. Preserve existing URLs, standalone launches, installed app updates and usable English HTML on Home and Privacy without JavaScript.

### GoatCounter

Extend [spec 007](007-goatcounter-analytics.md) with these events. Preserve the existing page views, `app_open` and `deal_*` counts.

| Event | Count once when |
| --- | --- |
| `language_active_en` | Setup first renders in English on a fresh play page load. |
| `language_active_fi` | Setup first renders in Finnish on a fresh play page load. |
| `language_selected_en` | Someone switches to English on Home, Setup or Privacy. |
| `language_selected_fi` | Someone switches to Finnish on Home, Setup or Privacy. |

Count one active language alongside each app open, including reloads and fresh installed launches. Automatic detection, fallback and restored choices never count as selections. Switching languages emits only the selection event. Rerenders, resuming, returning to Setup and reselecting the current language emit neither event. Read these as counts of opens and changes, not unique players.

Build event names only from registered language codes. Follow [the existing privacy and rollout rules](007-goatcounter-analytics.md#privacy-and-rollout). Send no browser language lists, player data, event properties or identifiers. Respect Do Not Track and production configuration. Drop offline and failed events without replay. Explain the local preference and both event types on Privacy in both languages.

## How to verify

- [x] Check browser preferences `sv-SE, fi-FI, en` select Finnish, unsupported languages fall back to English and a saved choice overrides both. Test blocked storage and invalid saved values.
- [x] Switch languages on all three pages. Check accessible names, document language, setup inputs, existing preferences, reloads and installed launches. Verify English navigation without JavaScript.
- [x] With identical draws in each language, compare assignments, private knowledge, Spyfall locations and review across all six games. Check unnamed and duplicate players, moderator labels and interrupted reveals.
- [x] Check Finnish at 320 px, especially role descriptions and confirmation buttons. Test offline switching and installed updates at both deployment paths.
- [x] With a fake collector, open Setup in English, switch to Finnish, deal, return to Setup and reload. Expect one `language_active_en`, one `language_selected_fi` and one `language_active_fi`. Test the reverse switch on Home and Privacy. Verify existing counts.
- [x] Inspect requests for private data. Confirm disabled analytics, Do Not Track and offline use send nothing and reconnecting replays nothing.
- [ ] Repeat the language event checks in an isolated GoatCounter dashboard before rollout.
- [x] Run `npm run typecheck`, `npm test`, `npm run build` and `npm run test:browser`.

Chromium checks passed at `/` and `/role-dealer/`, including offline switching, simulated installed launches and an app update that preserved the language choice. Physical-phone checks, including screen-reader output and installed app updates, are tracked in the [manual release checks](../plan.md#manual-release-checks).
