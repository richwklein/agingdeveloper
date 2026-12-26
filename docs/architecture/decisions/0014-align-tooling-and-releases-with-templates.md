# ADR-0014: Align tooling and releases with the Astro repository template

## Status

Accepted, 2026-12-26.

## Context

The maintainer runs several personal projects. Shared conventions for tooling, automation, and repository settings make it cheaper to move between them, as long as each project can still keep justified local differences. Drift from the shared baseline should be visible by comparing against the live templates, not a copied manifest that can drift itself.

Installs should be reproducible locally and in CI, and dependency updates should avoid freshly published versions while still refreshing the whole transitive graph, not only the direct dependencies Dependabot bumps. Releases should come from commit history, not hand-edited versions.

## Decision

Treat `richwklein/repo-template-astro` and its base template as this repository's operational baseline:

- **Baseline:** audit live template files and repository settings against the templates. Keep justified site-specific overrides, and put site-specific behavior, such as deployment, in companion workflows rather than editing canonical template workflows.
- **Toolchain:** use the Node.js and pnpm versions pinned in `.tool-versions`, with `packageManager` agreeing and one committed `pnpm-lock.yaml`. Install with a frozen lockfile in CI. Change versions in those files, not in copied commands.
- **Commits and releases:** follow the commit, branching, and merge conventions in `AGENTS.md`. release-please derives versions and changelogs from Conventional Commits and owns the `package.json` version.
- **Dependencies:** keep all packages in `devDependencies`, since the site deploys as static output. Browser code from them, such as `fuse.js`, is still bundled.
- **Resolution age:** keep pnpm's `minimumReleaseAge` equal to Dependabot's default cooldown, so local and Dependabot resolutions agree.
- **Lock refresh:** alongside grouped Dependabot updates, run a weekly full-lock refresh with a seven-day release age, no dependency scripts, and unchanged manifest ranges. It opens an ordinary pull request that goes through normal review and CI.

Changing package managers, leaving the template baseline, or publishing versions by hand requires revisiting this decision.

## Consequences

- Shared conventions lower the cost of switching between projects, but every local difference needs a reason and periodic comparison with the templates.
- One package manager and a frozen lockfile keep local and CI installs aligned. Switching managers means migrating the lockfile, scripts, actions, and documentation together.
- A minimum release age delays new versions, including fixes. A lock refresh still needs review; passing CI does not prove every dependency is safe.

## More information

- [Standardizing My Code Repositories](https://agingdeveloper.com/article/2026-05-23-repo-template-experience) ([source](../../../content/article/2026/05-23-repo-template-experience/index.mdx)): the two-layer template model and live drift audits.
- [PR #848](https://github.com/richwklein/agingdeveloper/pull/848), [PR #906](https://github.com/richwklein/agingdeveloper/pull/906), [PR #963](https://github.com/richwklein/agingdeveloper/pull/963), and [commit `7f2bff6`](https://github.com/richwklein/agingdeveloper/commit/7f2bff6): the move to pnpm, a brief switch to npm with the template, and the return to pnpm.
- [Issue #879](https://github.com/richwklein/agingdeveloper/issues/879) and [PR #880](https://github.com/richwklein/agingdeveloper/pull/880): dependency classification.
- [PR #1042](https://github.com/richwklein/agingdeveloper/pull/1042), [PR #1117](https://github.com/richwklein/agingdeveloper/pull/1117), and [PR #1119](https://github.com/richwklein/agingdeveloper/pull/1119): resolution age and the weekly lock refresh.
- [ADR-0013](0013-deploy-release-artifacts-with-actions.md): the site-specific deployment workflows.
