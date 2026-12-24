# Developing Role Dealer

Use Node.js 24 and npm. From the repository root, select the version in [.nvmrc](../.nvmrc) with nvm, then install dependencies and start Vite.

```sh
nvm use
npm ci
npm run dev
```

Open the URL Vite prints. The landing page is at `/` and game setup is at `/play/`.

## Planning work

Open a [GitHub issue](https://github.com/jonime/role-dealer/issues/new/choose) to add an idea, bug, or manual check to the [backlog](https://github.com/jonime/role-dealer/issues). A short description is enough to get started. Add acceptance criteria when the task is ready to pick up. Filing or updating an issue needs no pull request.

When a [GitHub Project](https://github.com/jonime/role-dealer/projects) is available, use its **Next up** view to pick the highest-ranked Ready issue and its board to see progress. An issue moves from **Backlog** to **Ready** once the outcome and checks are clear, then through **In progress**, **In review**, and **Done**. Until a Project is available, use the [open issues](https://github.com/jonime/role-dealer/issues?q=is%3Aissue+is%3Aopen+sort%3Acreated-asc) and start with the oldest actionable issue.

Keep acceptance criteria in the issue. If a change needs a durable spec, link it from the issue and add it to the [spec index](specs/README.md). For an implementation PR, use `Closes #123` when merging completes all the issue’s acceptance criteria. Use `Refs #123` for partial work. For a verification-only issue, record the result on the issue and close it once its checks pass.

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

The [game modules](../src/games/) define valid role combinations and what each player sees. Update the corresponding tests and the [Avalon](avalon.md) or [Resistance](resistance.md) guide when changing these rules.

## Publishing

Use semantic versions and Conventional Commit PR titles. Keep version bumps in release PRs so the version on Setup matches the deployed build. Documentation changes can skip a version bump. Repeat physical-phone checks for affected behavior when a release changes installation, offline play, updates, or private reveals.

The [GitHub Pages workflow](../.github/workflows/pages.yml) publishes on pushes to `main` or a manual run. It reads the base path from Pages. If the [custom domain](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) changes, rerun the workflow and check HTTPS. Saved settings and offline caches belong to the old origin, so users switching domains need to install again to use the new address from their home screen.

After publishing, refresh both the landing page and Setup. Apply the update on an existing installation, confirm saved settings survive, then reopen offline and complete a deal.
