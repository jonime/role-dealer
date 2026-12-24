# Role Dealer

## Choosing the next task

- Use [GitHub Issues](https://github.com/jonime/role-dealer/issues) for the backlog and the [spec index](docs/specs/README.md) for behavior and game rules. See the [development guide](docs/development.md#planning-work) for the workflow.
- Start with the issue the user names. For “do the next thing,” pick the highest-ranked Ready issue if a Project is available. Otherwise, check the open issues and pick the oldest actionable one with clear acceptance criteria. Record pending manual checks on the issue they verify or in a linked follow-up.

## Working in this repo

- Start new work from the latest `main` on a feature branch. Continue on the current PR branch for follow-up fixes to that PR.
- Keep the setup flow usable on one phone and offline. Preserve private reveals, saved preferences, and the installed app’s update behavior when touching those areas.
- Run the checks relevant to the change. For app changes, use `npm run typecheck`, `npm test`, and `npm run build`. Run `npm run test:browser` when changing the interface, routing, or offline behavior. Follow the README for Chromium and preview setup.
- Run `git diff --check` for documentation changes. Update the relevant spec and release checks when behavior changes.
- Open or update the PR with a Conventional Commit title and the checks that ran. Link the issue when one exists. Follow the [release policy](docs/development.md#publishing) for version bumps.
