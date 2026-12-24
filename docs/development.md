# Developing Role Dealer

Use Node.js 24 and npm. From the repository root, select the version in [.nvmrc](../.nvmrc) with nvm, then install dependencies and start Vite.

```sh
nvm use
npm ci
npm run dev
```

Open the URL Vite prints. The landing page is at `/` and game setup is at `/play/`.

## Planning work

Open a [GitHub issue](https://github.com/jonime/role-dealer/issues/new/choose) with a short description. Filing or refining an issue needs no pull request. Choose one type. Use the general backlog template for maintenance and verification and add the label manually.

| Type | Use it for | Ready when |
| --- | --- | --- |
| `bug` | Incorrect behavior | The issue describes how to observe the problem and what should happen instead. |
| `feature` | New or improved functionality | The intended behavior, scope boundaries and relevant edge cases are settled. |
| `maintenance` | Refactoring, dependencies, tooling or docs | The change and what must keep working are clear. |
| `research` | Investigation or product decisions | The question, constraints and expected output are clear. |
| `verification` | Manual checks or playtesting | The setup, steps and observations to record are clear. |

### Definition of Ready

An issue is **Ready** when someone can complete the stated task and check the result independently. Before moving it out of **Backlog**:

- Describe the outcome and add observable acceptance criteria to the issue.
- Link relevant rules or specs. Document lasting behavior and game rules in a spec and link it from the [spec index](specs/README.md).
- Resolve product decisions and dependencies needed for this task. The maintainer sets scope and priorities. The implementer chooses the technical approach and tests.

For example, researching Werewolf editions can start with an open question. Implementing Werewolf needs an agreed edition, player counts, roles and reveal rules. Record the recommendation on the research issue and open a separate implementation issue once the maintainer agrees.

### Selecting and finishing work

Use the [GitHub Project](https://github.com/jonime/role-dealer/projects) **Next up** view to pick the highest-ranked Ready issue that fits the request. Without a Project, apply the same readiness criteria to [open issues, oldest first](https://github.com/jonime/role-dealer/issues?q=is%3Aissue+is%3Aopen+sort%3Acreated-asc). For planning, pick a backlog item to refine. For implementation, choose a ready bug, feature or maintenance task.

Move work to **In progress** when it starts and **In review** when a PR is ready. Review against the acceptance criteria. Use `Closes #123` when merging meets them all or `Refs #123` for partial work. Record outstanding checks on the issue or in a linked follow-up.

Research and verification can go directly from **In progress** to **Done** without a PR. Record findings and follow-ups on the issue. Close research when the requested output is delivered and verification when its checks pass.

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

After publishing, refresh both the landing page and Setup. Apply the update on an existing installation, confirm saved settings survive, then reopen offline and complete a deal.
