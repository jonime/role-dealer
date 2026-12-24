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

| Type | Use it for | Move to Todo when |
| --- | --- | --- |
| `bug` | Incorrect behavior | The issue describes how to observe the problem and what should happen instead. |
| `feature` | New or improved functionality | The intended behavior, scope boundaries and relevant edge cases are settled. |
| `maintenance` | Refactoring, dependencies, tooling or docs | The change and what must keep working are clear. |
| `research` | Investigation or product decisions | The question, constraints and expected output are clear. |
| `verification` | Manual checks or playtesting | The setup, steps and observations to record are clear. |

### Moving from Backlog to Todo

Move an issue from **Backlog** to **Todo** when someone can complete the task and check the result independently. Before moving it, work through these steps.

- Describe the outcome and add observable acceptance criteria to the issue.
- Link relevant rules or specs. Document lasting behavior and game rules in a spec and link it from the [spec index](specs/README.md).
- Resolve product decisions and dependencies needed for this task. The maintainer sets scope and priorities. The implementer chooses the technical approach and tests.

### Issue workflow quick reference

Name an issue to work on it directly, or use one of these prompts. For **Todo** work, follow [Next up](https://github.com/users/jonime/projects/2/views/6) in order. If the Project is unavailable, choose the oldest eligible [open issue](https://github.com/jonime/role-dealer/issues?q=is%3Aissue+is%3Aopen+sort%3Acreated-asc).

| Ask the agent | Which issue | Expected result |
| --- | --- | --- |
| Prepare the next issue. | A **Backlog** item needing refinement | Record scope, findings, references and acceptance criteria. Move it to **Todo** when [ready](#moving-from-backlog-to-todo). |
| Implement the next issue. | **Todo** `bug`, `feature` or `maintenance` | Make the change, run checks and open a PR. |
| Research the next issue. | **Todo** `research` | Record findings, a recommendation and any decisions or follow-ups. |
| Verify the next issue. | **Todo** `verification` | Run the checks and record observations. Identify any checks that still need a person or device. |
| Work on the next issue. | First actionable **Todo** item of any type | Follow the task described by its type and acceptance criteria. |

Planning happens in **Backlog**. For example, ask “Prepare #40 for implementation.” Keep unresolved questions on the issue. Once the issue reaches **Todo**, a fresh session can start with “Implement #40.” To do both in one session, ask “Prepare and implement #40.”

For manual moves, use the [issue comment commands](#project-status-commands). Linked PRs follow [status sync](#pull-requests-and-status-sync).

### Research from question to decision

Move research to **Todo** as soon as the question, constraints and expected outcome are clear. A separate planning session is optional. [Claim the issue](#selecting-and-claiming-work) and move it to **In progress** when the investigation starts.

Record the options, evidence and recommendation on the issue. Ask the maintainer to settle product decisions and record the outcome so another session can pick up the work.

- **Define scope** ([#35, Werewolf](https://github.com/jonime/role-dealer/issues/35)). Compare editions and recommend player counts, roles, private reveals and moderator responsibilities. Once agreed, document the rules in a [game spec](specs/README.md) through a PR. Open a separate `feature` issue with acceptance criteria and link the spec.
- **Decide whether to proceed** ([#36, Spyfall and Mafia](https://github.com/jonime/role-dealer/issues/36)). Evaluate each game against offline play and one-phone handoff. Record the decision for each and open follow-ups only for games selected. Deciding to pursue neither can fully answer the question.

A linked spec PR goes through **In review**. If the findings fit on the issue, close it directly from **In progress** once its acceptance criteria are met. Research can reach **Done** before any implementation begins. Move each follow-up to **Todo** only when it meets its own readiness criteria.

### Selecting and claiming work

Before starting a Todo task, claim the issue so others can see who is working on it.

1. Check the current status, assignees and open PRs, including drafts. Skip claimed work when picking from the queue. If a named issue is already underway, coordinate with its owner before starting overlapping work.
2. Assign the responsible account and explicitly set the issue status to **In progress**. Assigning a person alone can leave it in **Todo**.
3. Refresh the issue and verify the assignee and status. If the update failed or another claim appeared, resolve the conflict before proceeding. A claim signals ownership but cannot prevent simultaneous edits.

### Project status commands

Repository admins and maintainers can move an issue on the [Role Dealer board](https://github.com/users/jonime/projects/2) by posting a new comment on that issue. Put one command on its own line at the end. For example, after checking readiness, post a comment like this.

```text
The acceptance criteria and offline checks are on the issue.

/status todo
```

| Command | Project status |
| --- | --- |
| `/status backlog` | Backlog |
| `/status todo` | Todo |
| `/status in-progress` | In progress |
| `/status in-review` | In review |
| `/status done` | Done |

The [workflow](../.github/workflows/project-status.yml) checks the comment author's current repository role. An agent posting as a maintainer uses that account's permissions. It ignores bot accounts, edits, PR comments and commands outside the final line. Use a new comment to retry. Wait for each command to finish before sending another on the same issue.

Look for 👍 from GitHub Actions after an accepted update. Refresh the board to confirm the status. A 👎 means the command was denied or failed. Check the author's role, command spelling and [workflow run](https://github.com/jonime/role-dealer/actions/workflows/project-status.yml). The issue must already be on the board and unarchived. If there is no reaction, check the run and current status before retrying.

Commands change the Status field only. Claiming work still requires assignment and verification. Use [status sync](#pull-requests-and-status-sync) for normal PR transitions. Setting **Done** does not close the issue.

#### One-time setup

1. As an account with write access to the project, create an expiring [classic GitHub personal access token](https://github.com/settings/tokens/new) with only the `project` scope. This scope covers all projects the account can manage. Review who can edit repository workflows.
2. In [Settings → Secrets and variables → Actions](https://github.com/jonime/role-dealer/settings/secrets/actions), add a repository secret named `GH_PROJECT_TOKEN`. Replace it before expiry. The workflow uses the built-in `GITHUB_TOKEN` for role checks and reactions. No Codex environment token is needed.
3. Once the workflow is on `main`, comment on an existing board issue with its current status, for example `/status todo` on a Todo issue. Confirm the reaction and status. If the run reports a missing secret or access error, check the secret name, expiration, scope and project access.

Run `node --test .github/scripts/project-status.test.mjs` to check the command handler locally with simulated API responses.

### Pull requests and status sync

With [issue status sync](https://docs.github.com/en/issues/tracking-your-work-with-issues/learning-about-issues/about-issue-statuses#syncing-statuses-with-projects) enabled, the board follows the issue. For a PR targeting `main` that meets all acceptance criteria, put `Closes #123` in the description to link it to the issue.

- A linked draft keeps work **In progress**. Opening a linked PR for review or marking a linked draft ready moves the issue to **In review**.
- Review against the acceptance criteria. If the last reviewable PR returns to draft, is unlinked or closes without merging, the issue returns to **In progress**.
- Merging the closing PR into `main` closes the issue as completed and moves it to **Done**.

For partial work, use `Refs #123`. This reference alone leaves the issue open and does not trigger review status. Record remaining work and outstanding checks on the issue or in a linked follow-up.

For verification without a PR, record results and follow-ups on the issue. Close it once its checks pass.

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

After publishing, revisit and reload the landing page online in a browser with offline assets installed. Check that the published game list and styles appear while Setup still has an update waiting. Take the browser offline and confirm the cached landing page links to playable Setup. Apply the downloaded update, confirm saved settings survive, then reopen offline and complete a deal. Run the browser checks at both `/` and `/role-dealer/` when changing service worker routing.

On the first release with online landing revalidation, an existing installation may still show the old landing page while its previous worker is active. Open Setup online and apply **Update now** when it appears, then revisit the landing page. From that release onward, an ordinary online visit or reload shows the published landing page independently of the Setup update.
