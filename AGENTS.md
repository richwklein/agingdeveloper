# Repository Instructions

These instructions apply to any agent (Claude Code, Copilot, etc.) working in repositories generated from `repo-template-astro`.

## Architecture decision records

ADRs under `docs/architecture/decisions/` are task-specific reference material. Do not load them into context at session startup or read the whole directory by default.

When a task evaluates or changes an architectural choice, or explicitly references an ADR, scan the [decision index](docs/architecture/decisions/index.md) for applicable titles, then read only the relevant records. Follow links to additional records only when needed to resolve a constraint or supersession. Check each record's status: Proposed drafts provide context, not approved requirements.

Skip ADR discovery for routine article or quote updates, formatting, and isolated fixes that do not affect an architectural decision. Use plain links for discovery; do not add automatic imports of ADR contents to agent instruction files.

## Toolchain

- Node.js (version pinned in `.tool-versions`)
- pnpm as the package manager and script runner (version pinned in `.tool-versions` and `package.json` `packageManager`)

## After editing source

When a task changes any `.js`, `.mjs`, `.cjs`, `.ts`, `.astro`, `.md`, or `.mdx` file, run these scripts before finishing:

```bash
pnpm run lint:fix
pnpm run format:fix
```

For larger changes, dependency changes, CI changes, or changes that may affect build/runtime behavior, also run:

```bash
pnpm run verify
```

`verify` runs lint, format-check, tests, and build — the same checks CI runs.

## Commits

Use [Conventional Commits](https://www.conventionalcommits.org/) for commit messages. The release workflow (release-please) parses these to generate changelogs and version bumps.

Allowed types: `feat`, `fix`, `chore`, `docs`, `refactor`, `test`, `build`, `ci`, `perf`, `style`.

Breaking changes: append `!` after the type (e.g., `feat!: rename public API`) or add a `BREAKING CHANGE:` footer.

### CHANGELOG sections

`release-please-config.json` sets `changelog-sections` so the generated `CHANGELOG.md` surfaces substantive work, not just `feat`/`fix`. Visible sections: `feat` (Features), `fix` (Bug Fixes), `perf` (Performance Improvements), `refactor` (Code Refactoring), `docs` (Documentation), `chore` (Miscellaneous Chores). The remaining types (`build`, `ci`, `test`, `style`) are hidden to keep dependency-bump and CI churn out of release notes. This affects only what is listed in the changelog — it does not change which types trigger a version bump.

## Release versioning

`package.json` is the version source of truth, owned by release-please. **Do not manually edit the `version` field** — release-please opens a release PR that bumps it. Merging the release PR cuts the tag + GitHub Release.

## Branching

- `main` is the default branch and is protected by a ruleset.
- All work happens in feature branches merged via pull request.
- Squash merges only — no merge commits, no rebase merges.
- Branches must be up to date with `main` before merging (strict status checks).
- Commits must be signed.

### Branch prefixes

Name branches with a hyphen-delimited type prefix that mirrors the Conventional Commit type. The PR labeler workflow uses this prefix to apply the matching label automatically.

| Prefix                                                                                                | Label           |
| ----------------------------------------------------------------------------------------------------- | --------------- |
| `feat-`, `feature-`                                                                                   | `enhancement`   |
| `fix-`, `bug-`, `bugfix-`                                                                             | `bug`           |
| `docs-`, `doc-`                                                                                       | `documentation` |
| `chore-`, `refactor-`, `test-`, `build-`, `ci-`, `perf-`, `style-`, `task-`, `maint-`, `maintenance-` | `task`          |

Example: `feature-add-search`, `fix-login-redirect`, `docs-readme-update`.

## Pull requests

This repo ships four PR templates aligned with the issue templates: `bug.md`, `enhancement.md`, `task.md`, `documentation.md` in `.github/PULL_REQUEST_TEMPLATE/`.

Pick one by appending `?template=<name>.md` to the compare URL, for example:

```text
https://github.com/<owner>/<repo>/compare/main...<branch>?template=enhancement.md
```

Type labels (`bug`, `enhancement`, `task`, `documentation`) are applied automatically by the PR labeler workflow based on the branch prefix above. Apply `breaking-change` manually when a PR introduces a backwards-incompatible change.

## Required gates before merge

- `lint` (eslint + prettier)
- `test` (vitest with coverage)
- `build` (astro check + astro build)
- `analyze (actions)` (CodeQL workflow analysis)
- `analyze (javascript-typescript)` (CodeQL source analysis)

## Drift audit

Install the audit skill: `npx skills add richwklein/skills`

Run `/repo-template-audit richwklein/repo-template-astro` to check that template-tracked files and GitHub repo settings still match the template.
