# Developing Role Dealer

Use Node.js 24 and npm. From the repository root, select the version in [.nvmrc](../.nvmrc) with nvm, then install dependencies and start Vite.

```sh
nvm use
npm ci
npm run dev
```

Open the URL Vite prints. The landing page is at `/` and game setup is at `/play/`.

## Planning work

Use [GitHub Issues](https://github.com/jonime/role-dealer/issues/new/choose) for public bug reports. A focused fix, documentation update or small maintenance change can go straight to a PR. Explain what changed, why and how you checked it.

For future work that needs design decisions, research or coordination, add a short Markdown file to the [spec backlog](specs/README.md#backlog). Use the next available number and a descriptive name such as `003-short-title.md`. Add a row to the index and link any relevant game rules. A starting point is below.

```md
# 003 – Short title

Status: todo

## Goal

What problem does this solve? What decisions or dependencies remain?

## Scope

What will change and what can wait?

## How to verify

- [ ] Describe an observable result and how to check it.
```

Keep one spec per focused change. Pick the first `todo` spec in index order that matches the requested work and has no blockers. For example, “Research the next game proposal” calls for findings and a recommendation. “Implement the next spec” skips research and playtests.

Keep the status in the file and index consistent. Use `in-progress` for unfinished work. When the checks pass, mark both entries `done` in the same PR and update any affected rules or requirements. Link the spec in the PR. For a public bug, use `Closes #123` when the fix is complete or `Refs #123` for partial work.

## Check a change

Run these commands in a second terminal. The build runs the TypeScript checks and writes the production app to `dist/`. For a standalone type check, run `npm run typecheck`.

```sh
npm test
npm run build
npx playwright install chromium
npm run test:browser
```

Playwright starts its own preview on port 4173. Leave that port free and rebuild after changes so the suite tests the latest code. If you already have a compatible Chromium binary, set `ROLE_DEALER_CHROMIUM` to its path and skip the browser installation.

For manual testing, run `npm run preview` after building. Local production builds default to `/role-dealer/`. To match the root path on roledealer.app, run `export ROLE_DEALER_BASE_PATH=/` in your shell before building and use that same shell for preview or browser tests.

## Changing game rules

The [game modules](../src/games/) define valid role combinations and what each player sees. Update the corresponding tests and [game spec](specs/README.md) when changing these rules.

## Publishing

Use semantic versions and Conventional Commit PR titles. Keep version bumps in release PRs so the version on Setup matches the deployed build. Documentation changes can skip a version bump. Repeat physical-phone checks for affected behavior when a release changes installation, offline play, updates, or private reveals.

The [GitHub Pages workflow](../.github/workflows/pages.yml) publishes on pushes to `main` or a manual run. It reads the base path from Pages. If the [custom domain](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) changes, rerun the workflow and check HTTPS. Saved settings and offline caches belong to the old origin, so users switching domains need to install again to use the new address from their home screen.

After publishing, revisit and reload the landing page online in a browser with offline assets installed. Check that the published game list and styles appear while Setup still has an update waiting. Take the browser offline and confirm the cached landing page links to playable Setup. Apply the downloaded update, confirm saved settings survive, then reopen offline and complete a deal. Check that Privacy opens from the landing page and Setup, including offline after the update. Run the browser checks at both `/` and `/role-dealer/` when changing service worker routing.

On the first release with online landing revalidation, an existing installation may still show the old landing page while its previous worker is active. Open Setup online and apply **Update now** when it appears, then revisit the landing page. From that release onward, an ordinary online visit or reload shows the published landing page independently of the Setup update.
