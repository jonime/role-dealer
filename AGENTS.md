# Role Dealer

## Choosing the next task

- Read [docs/plan.md](docs/plan.md) for requirements, follow-ups, and the release roadmap. See [README.md](README.md) for local setup and deployment.
- When asked to implement the next thing, start with the next explicitly named task in the plan. If none is named, take the first unchecked implementation item in Proposed follow-ups, then the earliest unshipped release item. Track pending manual checks alongside the work they verify.

## Working in this repo

- Start new work from the latest `main` on a feature branch. Continue on the current PR branch for follow-up fixes to that PR.
- Keep the setup flow usable on one phone and offline. Preserve private reveals, saved preferences, and the installed app’s update behavior when touching those areas.
- Run the checks relevant to the change. For app changes, use `npm run typecheck`, `npm test`, and `npm run build`. Run `npm run test:browser` when changing the interface, routing, or offline behavior. Follow the README for Chromium and preview setup.
- Run `git diff --check` for documentation changes. Update the roadmap and release checks when behavior changes.
- Open or update the PR with a Conventional Commit title and the checks that ran. Follow the release policy in the plan for version bumps.
