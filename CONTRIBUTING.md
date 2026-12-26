# Contributing

## Commit messages

This repo uses [Conventional Commits](https://www.conventionalcommits.org/). The release workflow (release-please) parses commit messages to generate changelogs and version bumps.

Allowed types: `feat`, `fix`, `chore`, `docs`, `refactor`, `test`, `build`, `ci`, `perf`, `style`.

Breaking changes: append `!` (e.g., `feat!: rename public API`) or include a `BREAKING CHANGE:` footer.

Examples:

```text
feat(auth): add SSO sign-in
fix: stop crashing on empty search results
chore(deps): bump astro to 6.2.0
docs: clarify deployment steps
```

## Branching and PRs

- `main` is protected by a ruleset.
- Work happens on feature branches. PRs only — no direct pushes to `main`.
- Merges are squash only. No merge commits or rebase merges.
- Branch must be up to date with `main` before merging (strict status checks).
- Commits must be signed (SSH or GPG signing required by ruleset).

## Verify commits are signed

```sh
git log --show-signature -1
```

If the signature line is missing, the commit will be rejected at merge by the ruleset.

## Guest authors

Guest articles that fit the theme of the site are welcome. Open a pull request with the article and an author entry, and I'll review it before deciding whether to publish it. The [guest authors article](https://agingdeveloper.com/article/2020-08-22-guest-authors) explains where each file goes.

Write with the readers of The Aging Developer in mind. Guest articles can't promote or link to products or services you or your employer offer. I also don't accept submissions that I consider a part of a mass marketing campaign. I'll close pull requests that violate either rule.

## Content guidelines

- Articles live in `content/article/<year>/<MM-DD-slug>/index.mdx`, with their images in the same folder.
- Authors live in `content/data/author.json`, with avatar images in `content/image/`.
- Cover images are cropped to 21:9 on article pages and cards, and to a 3:4 portrait on cards at the widest breakpoint, so keep the subject near the center. Social media previews use the image as-is, so size it to 1920px on the longest side.

## Code guidelines

- Tests use [Vitest](https://vitest.dev/). New components need unit tests, with a [snapshot test](https://vitest.dev/guide/snapshot.html) as the minimum. Give each logic branch its own unit test.
- When you register a component on the article page's `<Content components>` in `src/pages/article/[id].astro`, consider whether it should also go in the feed's component map in `src/utils/feed.ts`. Components left out render with MDX defaults in the RSS, Atom, and JSON feeds.
- Icons come from [Bootstrap Icons](https://icon-sets.iconify.design/bi/) through iconify.
- VS Code is the main editor. The checked-in [`.vscode/settings.json`](./.vscode/settings.json) formats with Prettier on save and applies ESLint fixes, and [`.vscode/extensions.json`](./.vscode/extensions.json) lists the recommended extensions.
- After editing source or content, run `pnpm run lint:fix` and `pnpm run format:fix`. For larger changes, run `pnpm run verify`, which runs the same checks as CI.

## Maintaining

### Build variables

The workflows use one GitHub Actions repository variable:

- `ANALYTICS_TRACKING_ID`: Analytics tracking id made available to the build.

The reusable build workflow at [`.github/workflows/build-artifact.yaml`](./.github/workflows/build-artifact.yaml) also accepts a `deploy-context` input. That input sets the site origin used for Astro's `site` setting, the sitemap, and other absolute URLs, and controls production-only behavior in the app:

- [`.github/workflows/deploy-preview.yaml`](./.github/workflows/deploy-preview.yaml) builds with `deploy-context: deploy-preview`
- [`.github/workflows/deploy-release.yaml`](./.github/workflows/deploy-release.yaml) builds with `deploy-context: production`

The analytics script is only injected when the deploy context is `production`. Preview deploys still receive the analytics id in the build environment, but the script is not rendered.

The Netlify deploy workflows also require two GitHub Actions repository secrets:

- `NETLIFY_API_TOKEN`: Token used by the Netlify CLI to create preview and production deploys.
- `NETLIFY_SITE_ID`: Netlify site identifier for the target site.

These secrets are used by [`.github/workflows/deploy-preview.yaml`](./.github/workflows/deploy-preview.yaml) and [`.github/workflows/deploy-release.yaml`](./.github/workflows/deploy-release.yaml).

For local runs, the deploy context falls back to `dev`, which sets the site origin to `http://localhost:4321`. Any other deploy context uses `https://agingdeveloper.com`. To build locally with production-only behavior enabled:

```shell
ANALYTICS_TRACKING_ID=G-XXXXXXXXXX \
DEPLOY_CONTEXT=production \
pnpm run build
```

### Dependency refresh

Update the asdf pnpm plugin with `asdf plugin update pnpm` before running
`asdf install` for pnpm 11. Then run `pnpm update` and review the
manifest and lockfile diff. Respect the five-day minimum release age and keep
TypeScript on version 6 until its dependents support a newer major. Run
`pnpm install --frozen-lockfile`, `pnpm run verify`, and `pnpm run test:coverage`.
Commit the approved manifest and lockfile together.

### Weekly lockfile refresh

The workflow runs Mondays at 09:17 UTC and supports manual dispatch. It
refreshes only `pnpm-lock.yaml` using the pinned Corepack pnpm, a seven-day
release-age window, and no dependency scripts. It preserves manifest ranges
and the TypeScript hold. The release bot needs its GitHub App installed with
repository contents and pull-request write permissions and the
`RELEASE_BOT_CLIENT_ID` and `RELEASE_BOT_PRIVATE_KEY` secrets configured.

The equivalent generation command is:

```sh
corepack pnpm update --lockfile-only --ignore-scripts --no-save --depth Infinity --minimum-release-age 10080
```

Review the lockfile and any new install-script versions, and require normal CI
before merging. This whole-lock refresh complements the grouped Dependabot
version and security pull requests and keeps their existing schedules and
cooldowns in place.
