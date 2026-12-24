# Role Dealer

## Choosing the next task

- Use [GitHub Issues](https://github.com/jonime/role-dealer/issues) for the backlog and the [spec index](docs/specs/README.md) for behavior and game rules. See the [development guide](docs/development.md#planning-work) for the workflow.
- Start with the issue the user names. For planning, choose a **Backlog** issue to refine unless the user specifies one.

## Planning and implementing

- **Prepare an issue** by checking the specs, proposing an outcome and scope, and writing observable acceptance criteria on the issue. For research, record findings and a recommendation. Leave code unchanged during planning.
- For a manual Project status change, follow the [issue comment commands](docs/development.md#project-status-commands). Post one command on the final line of a new issue comment and verify the resulting status. If it fails, report the failed transition. Leave automatic PR transitions to status sync.
- **Finish planning** by recording relevant findings, agreed scope, acceptance criteria and references on the GitHub issue so another agent can work without the planning conversation. Keep the issue in **Backlog** and document any unresolved product decisions. Move it to **Todo** once it meets the [readiness criteria](docs/development.md#moving-from-backlog-to-todo). Only start implementation if the user requested it.
- **Implement the next issue** by choosing the first eligible **Todo** issue labeled `bug`, `feature`, or `maintenance` in [Next up](https://github.com/users/jonime/projects/2/views/6). If the Project is inaccessible, use the oldest eligible **Todo** issue. If none qualifies, say what needs clarification or preparation. A research issue or manual check does not authorize implementation.
- **Claim the issue before starting development.** Check its current status, assignees and open PRs. Skip work already claimed or underway. Assign the responsible account, set **In progress** and re-read the issue to verify ownership and status before branching. If the claim fails or conflicts, report it before proceeding.
- The maintainer decides product scope, priorities, supported rules and what players may see. If a decision is missing or conflicts with a spec, explain the options and recommend one before asking the maintainer. Pause only the affected work.
- The implementer chooses the technical approach and tests within the agreed scope. Check the result against the issue and record pending manual checks there or in a linked follow-up.

## Working in this repo

- Start new work from the latest `main` on a feature branch. Continue on the current PR branch for follow-up fixes to that PR.
- Keep the setup flow usable on one phone and offline. Preserve private reveals, saved preferences, and the installed app’s update behavior when touching those areas.
- Run the checks relevant to the change. For app changes, use `npm run typecheck`, `npm test`, and `npm run build`. Run `npm run test:browser` when changing the interface, routing, or offline behavior. Follow the README for Chromium and preview setup.
- Run `git diff --check` for documentation changes. Update the relevant spec and release checks when behavior changes.
- Open or update the PR with a Conventional Commit title and the checks that ran. Use `Closes #123` for complete work or `Refs #123` for partial work. Follow the [status sync rules](docs/development.md#pull-requests-and-status-sync) for **In review** and **Done**. Follow the [release policy](docs/development.md#publishing) for version bumps.
