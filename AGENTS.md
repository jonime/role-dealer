# Role Dealer

## Planning and implementing

- Use the [spec backlog](docs/specs/README.md#backlog) for planned work and GitHub Issues for public bug reports. Small, self-contained changes can go straight to a PR.
- Start with the work the user names. For “implement the next spec”, choose the first unblocked implementation spec marked `todo`. If none qualifies, say what remains and why. Research and manual checks only authorize the work described.
- For planning requests, write or refine a [numbered spec](docs/development.md#planning-work) and update the index. Leave code unchanged. The maintainer decides priorities, supported rules and what players may see. Flag unresolved decisions and recommend an approach.
- Verify the agreed outcomes before marking a spec `done` in both the file and index in the same PR. Record pending checks in the spec. Never claim a manual check that has not been performed.

## Working in this repo

- Start new work from the latest `main` on a feature branch. Continue on the current PR branch for follow-up fixes to that PR.
- Keep the setup flow usable on one phone and offline. Preserve private reveals, saved preferences, and the installed app’s update behavior when touching those areas.
- Run the checks relevant to the change. For app changes, use `npm run typecheck`, `npm test`, and `npm run build`. Run `npm run test:browser` when changing the interface, routing, or offline behavior. Follow the README for Chromium and preview setup.
- Run `git diff --check` for documentation changes. Update the relevant spec and release checks when behavior changes.
- Open or update the PR with a Conventional Commit title and the checks that ran. Link the spec when applicable. For reported bugs, use `Closes #123` for a complete fix or `Refs #123` for partial work. Follow the [release policy](docs/development.md#publishing) for version bumps.
