# Role Dealer — MVP specification and implementation plan

> Historical MVP plan and validation record. Browse the [spec index](specs/README.md) for requirements and game rules, the [development guide](development.md) for the current workflow, and the [spec backlog](specs/README.md#backlog) for pending work.

## 1. Product goal

Role Dealer is a small, mobile-first, offline-capable web app for privately dealing secret roles in physical social deduction games. It replaces the role distribution and initial information-sharing ceremony, not the board game itself.

The first supported game is Avalon. The architecture should leave room for Secret Hitler and other hidden-role games without making the first release a generic game engine.

**Core promise:** Configure the game, pass one phone around, let everyone privately see their role and permitted information, and start playing.

## 2. Scope

### In scope for v0.1

- Select a supported game.
- Configure player count, optional player names and supported role options.
- Validate the role configuration before dealing.
- Randomly assign roles and calculate private information.
- Reveal one player's information at a time using a pass-and-play flow.
- Finish the setup and start another game with the same configuration.
- Remember non-secret settings on the device.
- Support installation and offline use as a PWA.

### Explicitly out of scope

- Gameplay, voting, quests, scoring, statistics or timers.
- Audio narration, chat, rooms, QR codes or multi-device synchronization.
- Accounts, databases, servers, ads or third-party tracking. The original MVP also excluded analytics. The [GoatCounter spec](specs/007-goatcounter-analytics.md) describes the proposed exception for aggregate play counts.
- A custom game editor, plug-in marketplace or complex rules language.
- Native iOS/Android applications and app store distribution.
- Implementing additional games before the first game is working.

Add features only when they materially simplify real-world setup.

## 3. User experience

### Flow

```text
Select game → Configure → Deal → Pass to player
                                    ↓
                              Reveal privately
                                    ↓
                               Hide & pass
                                    ↓
                  All players done? ── No → Next player
                          │
                         Yes
                          ↓
                    Ready to play
                          ↓
           Review roles / New game / Change setup
```

### Screens

**Game selection**
- Show supported games only; initially Avalon.
- If there is only one supported game, take the user directly into its configuration. Retain the ability to add a game picker later.

**Setup**
- Player count and role options, with sensible valid defaults.
- Names are optional; default to Player 1, Player 2, etc.
- Show a clear summary of the role composition, never the dealt assignments.
- Show the installed build version at the bottom of Setup.
- Prevent dealing an invalid configuration; explain the specific error.

**Pass to player**
- Show the current player's name or number and progress (e.g. Player 3 of 7).
- Pointer input reveals only after a 600 ms hold followed by release on the control. A short tap, leaving the control, pointer cancellation or an interruption cancels the hold. Keyboard and assistive activation use an explicit second confirmation without a time limit.
- Use one prominent primary button.

**Private reveal**
- Show the current player's role, relevant team alignment and only the information the rules permit this player to know. Show the current player's name above the role card and use names for known players in the card. Use seat numbers for unnamed players and to distinguish shared names.
- Put a one-sentence reminder of the role's goal or ability under its name, above any clues.
- Use concise, original wording; do not reproduce commercial cards, artwork, logos, narration or rulebook text.
- A single activation of Hide & pass removes the private content before moving to the next player. Place it lower than the reveal control in the normal flow.
- On interruption (app hidden or phone locked), hide private content and require an explicit reveal again.
- Keep earlier players’ roles hidden throughout the handoff.

**Ready to play**
- Confirm that every player has seen their information.
- After the tabletop game ends, players can hold to reveal all roles and tap **Hide roles** to cover the list. Backgrounding the app hides the list and requires a fresh confirmation.
- Hold to start a new deal or change setup. Either action clears the old deal. Refreshing or closing the app clears it too.

### Visual and accessibility requirements

- Design for a narrow mobile viewport first, including 320 px width; support desktop as a secondary layout.
- Keep the interface single-column, with a large primary action and minimal navigation.
- Aim for touch targets at least 44 × 44 CSS pixels, readable text and sufficient contrast.
- Preserve focus visibility and keyboard operability.
- Do not communicate role alignment through color alone.
- Account for mobile safe areas, orientation changes and on-screen keyboards.
- Avoid decorative text, unnecessary animations and external asset dependencies.
- Use the Role Dealer name and an original, simple icon and visual identity.

## 4. Functional specification

Treat these requirement IDs as stable references for implementation, tests and PRs.

| ID | Requirement |
| --- | --- |
| RD-01 | The app supports a registry of available games and cleanly supports one game initially. |
| RD-02 | The selected game's configuration validates player count, role composition and incompatible options. Invalid input cannot produce a deal. |
| RD-03 | A valid deal gives every player exactly one role and matches all configured role counts. |
| RD-04 | Use an unbiased shuffle driven by Web Crypto. Inject a random source for deterministic tests; avoid random sorting and modulo bias. |
| RD-05 | Private knowledge is calculated from the complete assignment following the selected game rules. No player receives unauthorized information. |
| RD-06 | The normal flow exposes private information only after a completed hold or accessible confirmation for the current player. |
| RD-07 | Hiding a role immediately removes private text from the rendered UI. The next player starts on a neutral handoff screen. |
| RD-08 | Backgrounding the app while revealing a role returns it to a hidden state without advancing the player. |
| RD-09 | Refreshing or closing the app never restores an active deal or a previously revealed role. |
| RD-10 | The app remembers valid non-secret setup preferences locally, tolerates unavailable/corrupt storage and falls back to defaults. |
| RD-11 | Dealing again creates a fresh assignment from the current valid settings and resets all progress. Changing setup discards any active deal. |
| RD-12 | After first successful online load and installation of the offline assets, the full setup flow works without an internet connection. |
| RD-13 | The PWA has a name, original icons, manifest, scoped start URL and standalone display mode; it is installable on supported browsers. |
| RD-14 | Production builds and offline assets work at the GitHub Pages repository subpath or the custom-domain root. |
| RD-15 | The app sends no player names, roles or other game state to servers or third parties. |

### Game rules and correctness

The [Avalon rules specification](avalon.md) records the confirmed edition, role options, composition and private knowledge. Use original interface copy and visual assets.

Treat rule accuracy as release-critical; cover each supported role and exceptional visibility interaction with focused tests. Defer unsupported variants until their rules are verified.

## 5. Technical design

### Proposed stack

- Vite + React + TypeScript.
- Plain CSS; no component library unless a real need emerges.
- vite-plugin-pwa for the manifest and service worker.
- Vitest for pure logic and state tests. Add a small number of UI tests if beneficial.
- npm and a committed lockfile; use a supported Node LTS release and pin it for CI.
- GitHub Actions + GitHub Pages, no backend.

Use stable, compatible dependency versions at implementation time. Choose the simplest implementation that satisfies the acceptance criteria.

### Suggested structure

```text
src/
  components/        # small shared UI elements
  screens/           # setup, handoff, reveal, completion
  games/
    types.ts
    registry.ts
    avalon/          # game-specific setup and knowledge logic
  engine/
    shuffle.ts
    deal.ts
    session.ts       # pure session transitions as needed
  storage/           # versioned, non-secret preferences
  App.tsx
  main.tsx
  styles.css
public/
  icons/
.github/workflows/
docs/plan.md
README.md
```

This structure is a suggestion, not a requirement to create every file upfront.

### Game extension boundary

Keep one small TypeScript interface for the supported game definitions. A definition should provide:

- Stable game identifier and display name.
- Supported player-count limits and default configuration.
- Configuration validation and resulting role composition.
- Calculation of permitted private information from a completed assignment.

The shared engine handles shuffling, seat assignment and reveal-session transitions. The game definition owns the game-specific rules. The UI renders neutral role and private-information data; it should not need game-rule conditionals scattered across screens.

Do not design this interface around hypothetical games. Extract common behavior as required by the first real implementation.

### State and privacy

Separate state into two categories:

| State | Where |
| --- | --- |
| Selected game, shared player count and names, role preferences per game | Versioned localStorage |
| Dealt roles, private knowledge, current reveal and progress | In-memory session only |
| Static app assets | Service worker cache |

Represent progress from setup through private handoffs to Ready to play. Keep the dealt roles in memory for optional end-of-game review. Hide the review on interruption and clear the deal on refresh, restart, or change of setup. Browser back navigation must preserve the privacy of earlier reveals.

Local-only role dealing protects against accidental exposure in normal use; it is **not** anti-cheat security against someone with access to browser developer tools, device memory or screenshots. Do not claim otherwise. There is also no messaging or synchronization between devices.

### PWA and deployment

- Publish the static build output with GitHub Actions to GitHub Pages.
- Use the path reported by GitHub Pages to configure the Vite base path, manifest and service worker scope.
- Avoid server-dependent routes or URL state carrying roles.
- Precache the application shell and required assets, not session state.
- On an online visit or reload, revalidate the static landing HTML with the server even while a playable app update is waiting. If the network is unavailable, serve the landing HTML and styles from the active worker's precache. Keep the **Start playing** link pointed at Setup under the deployment base path.
- Check for service worker updates on open, when returning to the foreground, and after reconnecting. Offer **Update now** on Setup. On Ready to play, explain that the update clears the current deal and require **Hold to update**. Applying an update preserves saved setup and leaves deals in other tabs running. An already downloaded update can be applied offline.
- Document development, testing, building, deployment and home-screen installation in README.
- Use browser-supported install instructions; do not assume every platform provides a custom install prompt.

## 6. Acceptance criteria and testing

### Automated tests

| Test | Acceptance condition |
| --- | --- |
| Configuration / RD-02 | Supported boundaries and valid options pass; invalid combinations and counts fail with useful errors. |
| Deal invariants / RD-03, RD-04 | Deterministic test seeds produce complete assignments with no duplicated/missing seats or incorrect role counts; shuffle handles boundary cases. |
| Knowledge / RD-05 | Fixed assignment fixtures cover every supported role, including exceptional visibility rules, with both positive and negative assertions. |
| Session / RD-06–RD-09 | Only the intended player's role is exposed after reveal; advancing, hiding, backgrounding and resetting remove it; reload never resumes a secret session. |
| Storage / RD-10 | Valid preferences round-trip; missing, malformed, outdated or inaccessible storage falls back safely; no secret assignments are serialized. |
| Replay / RD-11 | New deal resets progress and uses current settings without reusing the old assignment object. Coincidentally identical random outcomes are allowed. |
| Build / RD-14 | Type checking, tests and the production build pass; generated URLs and asset paths are valid for the configured base. |

### Manual release checks

- Complete an entire setup on a small Android/Chrome viewport and an iPhone/Safari viewport (real devices where available).
- Verify optional names and anonymous seats, minimum and maximum player counts, and changing role options.
- Check that Setup and the landing page list games in the same alphabetical order. Reopen Setup offline and check that the previously selected game, seat count and roster are restored.
- On a small Android phone and iPhone, check that the full game title, seat range and any moderator suffix fit in the closed Game selector and appear in the open native picker. Check that the additional moderator note is readable for Mafia and Werewolf and disappears when switching to Spyfall.
- Verify that the handoff page, previous screen, interruption and reload do not accidentally reveal private information.
- On a small phone, check that the role reminder and any clues are easy to scan and disappear when you tap **Hide & pass**.
- After a deal, verify that **All roles** shows team names for The Resistance and role names alongside teams for Avalon, Secret Hitler, Werewolf and Mafia.
- For Werewolf, verify the moderator note and role composition at 8, 9 and 10 seats. Complete an offline handoff, check that each player sees only their own role and team, and confirm the moderator can start the first night from **Ready to play** with the phone put aside.
- For Spyfall, use airplane mode after caching the app on a phone. Compare the 18 possible locations on Setup and **Ready to play**, interrupt and reopen a Local’s reveal, and check that the Spy’s card keeps the location hidden. Open the protected review and verify the location appears once alongside the seat assignments.
- For Mafia, cache the app on a phone and run an eight-seat deal in airplane mode. Interrupt a private reveal and check that it hides without advancing. Confirm the moderator can start the first night with the phone put aside and that the protected review shows eight assignments.
- On an installed phone, switch between English and Finnish on Home, Setup and Privacy. Confirm the choice survives an update and an offline launch. In a Finnish deal, check that screen-reader labels, role clues and confirmations use Finnish, and that names and setup choices survive the switch.
- Verify keyboard navigation and readable contrast; no horizontal overflow on the smallest supported view.
- Install/open the app as a PWA where supported, then complete a new deal while offline after the initial cache is ready.
- Check the deployed GitHub Pages URL, including direct refresh, asset loading, manifest scope and service worker behavior.
- Confirm there are no external requests carrying player/session information.

If a target device or browser is unavailable for testing, record that limitation rather than claiming verification.

## 7. Implementation milestones

- [x] **M0 — Confirm the spec.** Inspect the repository; confirm product scope, stack and initial game rules. Record unresolved product decisions before implementing affected requirements. See the [Avalon rules](avalon.md).
- [x] **M1 — Foundation.** Scaffold the app, basic mobile layout, type checking, tests and CI. Provide a working local development command.
- [x] **M2 — Game logic.** Implement validation, random dealing, role information calculation and representative fixtures. Pass all rule tests before connecting the UI.
- [x] **M3 — Pass-and-play UI.** Implement the setup, handoff, reveal and completion flow. Cover interruption and reset behavior.
- [x] **M4 — Preferences and PWA.** Add safe local storage, manifest, original icons and offline caching. Test reload and offline behavior.
- [x] **M5 — Deployment and review.** Configure Pages, verify production behavior, complete the manual checks and update documentation.

Each milestone should leave the project in a working, testable state. Prefer small commits that correspond to requirements.

### v0.1 validation record

| Requirements | Verified |
| --- | --- |
| RD-01–RD-05 | Unit tests cover composition at each supported count, incompatible options, unbiased draws with deterministic inputs and visibility for all eight roles. |
| RD-06–RD-11 | Unit tests cover session transitions and storage fallbacks. Chromium completes the five-player flow, confirms focus and keyboard confirmation, checks short taps and cancelled touch holds, simulates a hidden page, checks removal of private content and verifies replay and reload. |
| RD-12–RD-15 | Chromium loads the production repository path, confirms worker control and manifest icons, reloads offline, and completes a ten-player deal. Browser tests check that requests stay under the app path even when names are in use. Chromium reported no installability errors in a regular profile. |
| Mobile layout | Chromium checks at 320 px, Pixel 7, iPhone 13 and desktop viewport sizes found no horizontal overflow. Setup and handoff were visually reviewed at 320 px. |

GitHub Actions deployed the production build to [GitHub Pages](https://jonime.github.io/role-dealer/). The user verified **Update now** on the installed app, reopened it from the home screen and completed a deal in airplane mode, and confirmed that a quick tap on **Hold to reveal** kept the role hidden. Locking and unlocking the phone during a reveal required an explicit reveal again. The user also verified offline play and private reveals on an iPhone and confirmed that the v0.1.1 update worked in Safari.

## 8. Original spec-driven development workflow

The [development guide](development.md#planning-work) describes the current workflow.

This file is the initial source of truth for the MVP. Keep the process lightweight: no special spec framework or generated documentation is required.

For every agent session or feature:

1. Read this file, README and any repository-level agent instructions; inspect existing code and tests.
2. Identify the requirement IDs in scope and note any ambiguity, conflict or missing rule decision.
3. Propose a short implementation plan and test approach before making changes.
4. Implement incrementally. For rule and engine logic, write failing tests first where practical.
5. Run relevant tests, type checking and the production build; review mobile and offline behavior when affected.
6. Mark completed milestones and record validation results, limitations and any approved specification changes.
7. Report files changed, requirement coverage, test results and outstanding questions.

The spec describes required behavior; the implementation plan describes how to reach it. If requirements change, update the spec before implementing the change. Do not silently change behavior to make tests pass. Small implementation choices may be documented without approval; material changes to scope, privacy, game rules or dependencies should be discussed first.

When the project grows, split game rules into files such as `specs/games/avalon.md` and add a lightweight `AGENTS.md` that points coding agents to the specification and test commands. Keep detailed design decisions in the repository only when they become useful.

## 9. Definition of done for v0.1

- All RD-01–RD-15 requirements are implemented and covered by automated or documented manual acceptance checks.
- The initial game's supported rule configurations are verified.
- A group can complete setup on one phone without accounts, network access after first load, or seeing previous players' roles in the normal flow. For Avalon, try a preset, edit one role selection, and check that each player can hide their reveal before passing the phone.
- Tests, type checking and the production build pass.
- A usable GitHub Pages deployment and installable PWA are verified, or any unavailable deployment/device checks are explicitly reported.
- README explains the app, local development and deployment.
- No out-of-scope gameplay features are added.

## 10. Decision log

| Decision | Rationale |
| --- | --- |
| Role Dealer | Game-agnostic name that describes the single core task. |
| One-phone pass-and-play | Avoids rooms, networking and synchronization. |
| Mobile-first PWA | No app-store distribution; installation and offline use. |
| Static hosting | No server-side game state or database needed. |
| React + TypeScript | Small, predictable screen transitions and typed rule boundaries. |
| Avalon first | Build one reliable adapter before expanding to other games. |
| Lightweight spec-driven development | Give agents stable requirements and acceptance checks without process overhead. |

The user confirmed original *The Resistance: Avalon* for 5–10 players with its four optional characters. The MVP uses the proposed React stack and an original, high-contrast visual identity.

## 11. Post-MVP delivery and backlog migration

- [x] **Offer PWA updates between games.** Check for an updated service worker when Role Dealer opens or returns to the foreground online. Show **Update now** on Setup and **Hold to update** when a deal is ready for play or review. Applying the update preserves saved setup preferences. Defer activation during private handoff and role review, and keep the cached version playable offline.
- [x] **Show player names on the private reveal screen.** Use names on their own when they identify a single player. Keep seat numbers for unnamed players and shared names.
- [x] **Make installation easier to discover.** Setup offers **Install app** when the browser exposes `beforeinstallprompt` and opens the native prompt on tap. On iPhone Safari, Setup shows **Share → Add to Home Screen** instructions. Installation guidance is hidden in standalone mode and outside Setup. The user verified the installation guidance on real mobile devices. [MDN install prompt guidance](https://developer.mozilla.org/en-US/docs/Web/API/Window/beforeinstallprompt) · [Apple iPhone instructions](https://support.apple.com/guide/iphone/turn-a-website-into-an-app-iph42ab2f3a7/ios)

- [x] **Publish a crawlable landing page.** Explain the supported games and offline, private role dealing in HTML. Include page and sharing metadata and a direct link to Setup.

  Vite builds the landing page at `/` and the React app at `/play/`. Ordinary links support direct visits and refreshes on GitHub Pages. Setup, handoff, and reveal remain React state. The manifest keeps its identity and launches at `/play/`. A standalone launch at the former start URL opens Setup.

- [x] **Offer an optional end-of-game role reveal.** Reuse the private reveal’s hold gesture and keyboard confirmation. Show only teams for The Resistance and show roles alongside teams for Avalon. Protect actions that discard the current deal with the same confirmation, including a restart, changing setup, or accepting an update from Ready to play.

v0.2.0 shipped editable Avalon role suggestions and a GitHub link on Setup. The user verified the update, preset controls, offline setup, and GitHub link on iPhone. v0.3.0 shipped [The Resistance](resistance.md) and a game picker, with automated coverage for private knowledge and preference migration.

These links record the earlier migration to GitHub Issues. The [spec backlog](specs/README.md#backlog) now tracks planned work.

- [#31 Verify live search indexing](https://github.com/jonime/role-dealer/issues/31) and [#32 verify the home-screen upgrade](https://github.com/jonime/role-dealer/issues/32).
- [#34 Add Secret Hitler setup](https://github.com/jonime/role-dealer/issues/34), [#35 define Werewolf setup](https://github.com/jonime/role-dealer/issues/35), and [#36 evaluate Spyfall and Mafia](https://github.com/jonime/role-dealer/issues/36).

Before adding each game to the picker, confirm the edition and rules, document what each player can see, and test fixed assignments.

When adding a game to the picker, update the landing page’s supported-games list. Review the social preview description in `index.html` and the artwork in `public/social-preview.jpg` if the addition changes how the app should be described. Check the preview by sharing the live site after changing it.

### v0.2.0 setup changes

Start with Avalon role suggestions. Add a **GitHub** link beside the version at the bottom of Setup. Open the [Role Dealer repository](https://github.com/jonime/role-dealer) only on tap. Keep the link out of the handoff and private reveal screens.

Keep the current first-game default. A compact **Suggested roles** control above the optional roles could show each available combination and a one-line explanation. Selecting one sets the optional roles and updates the existing composition summary. Players can still edit the checkboxes. Keep names and player count intact. On count changes, revalidate the selection and explain any conflict before dealing.

The preset description area reserves enough space for the available descriptions, including when a custom selection has no description. The role checkboxes stay in place as players edit roles.

| Experience | Players | Optional roles | What changes |
| --- | --- | --- | --- |
| Beginner | 5–10 | None | Learn how Merlin and the Assassin interact. |
| Intermediate | 5–10 | Percival and Morgana | Percival sees two candidates for Merlin. |
| Advanced | 7–10 | Percival, Morgana and Mordred | Mordred is hidden from Merlin. |
| Expert | 10 | Percival, Morgana, Mordred and Oberon | Oberon and the other Evil players cannot identify one another during setup. |

Merlin and the Assassin are always included. With five or six players the Assassin and Morgana fill both Evil seats. Advanced requires three Evil seats and Expert requires four. Only show combinations that pass the existing validator. Check all 17 supported preset and player count combinations, manual edits and offline use before shipping.

These are starting points for playtesting. The [original rules](avalon.md) determine legality. A [community teaching guide](https://github.com/konentung/Discord-Avalon/blob/3188bbb110ed554175b9a62cc8666839dabf7a01/AVALON_RULEBOOK.md) starts with Merlin and the Assassin and introduces Percival and Morgana next. [Boardgame Hub](https://github.com/Ge0rgeChu/boardgame-hub/blob/a6a5ccf99bea39efdff0548d42eb25f8bc1e5540/lib/avalon/game.ts) adds Mordred at seven. [OpenBoardGame](https://github.com/CalvinNeo/OpenBoardGame/blob/cd33e225fc652ede59760948c84149444c034f46/game/avalon.py) also includes Oberon at ten.

### Original release policy proposal

See the [development guide](development.md#publishing) for the current release process.

Use semantic versions and Conventional Commit PR titles. A `fix:` can take v0.1.1 to v0.1.2. A `feat:` such as suggested roles can take it to v0.2.0. Keep version bumps in release PRs for now so the version on Setup matches the deployed build. Documentation-only changes can skip a version bump.

Use automated checks for routine changes. Repeat physical-phone checks for affected behavior when a release changes installation, offline play, updates, or private reveals.

The [vehicle catalog release process](https://github.com/jonime/fi-vehicle-catalog/blob/main/RELEASING.md) also handles npm publishing and changes to source data. If manual bumps become easy to miss, automate a reviewable release PR that updates the package version and lockfile, then tags the merged version and generates GitHub release notes. Coordinate the Pages deployment with the version bump so a new feature ships with its new version.
