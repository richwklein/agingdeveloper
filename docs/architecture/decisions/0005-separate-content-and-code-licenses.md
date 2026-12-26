# ADR-0005: Separate published content from code and its license

## Status

Accepted, 2026-12-26.

## Context

The repository holds two kinds of material with different purposes and reuse terms: personal writing and media published on the site, and application code that others may reuse. Each needs a license that fits it, and contributors should be able to tell which terms apply from where a file lives. Changes to content and changes to code should stay distinct concerns even when one pull request touches both.

Content and code were kept in separate directories from the start. Early versions of Astro content collections expected entries under `src/content/`, so content moved inside the source tree during the Astro migration. Astro's loader API now accepts any base directory, and [PR #1010](https://github.com/richwklein/agingdeveloper/pull/1010) restored the top-level `content/` directory with its own license.

## Decision

Keep published content and code in separate top-level directories with separate licenses:

- **Content:** store articles, media, and structured publication data under `content/`. License it under CC BY-SA 4.0 unless a file says otherwise, as stated in `content/LICENSE.md`.
- **Code:** keep source, tests, workflows, and repository configuration under `src/`, `test/`, `.github/`, and the repository root, licensed under MIT in the root `LICENSE`.
- **Notices:** an explicit per-item notice or image credit overrides the directory default. Preserve those notices when moving or editing content.
- **Documentation:** describe the split in the root README and `content/LICENSE.md`, and keep the two descriptions consistent.
- **Loading:** read articles and structured data through collection loaders and shared utilities that point at `content/`. Site-level images in `content/image/` may be imported directly by pages and components.

Place new published material in `content/` and new repository design documentation in `docs/`. Code that only exists to render content belongs in `src/`, not beside the content it renders. Moving content back under `src/`, splitting it into another repository, or changing either license requires revisiting this decision. This record is not a rights audit of third-party material.

## Consequences

- Readers and contributors can identify the default terms from a file's location, with explicit notices for exceptions.
- Content and code changes are easy to tell apart in review, while both can still ship in one pull request.
- Loader bases, image globs, and CI change detection all depend on the `content/` path. Moving content requires updating them together.
- Contributors must carry credits and license exceptions along with any asset they move or reuse.

## More information

- [Issue #27](https://github.com/richwklein/agingdeveloper/issues/27), [issue #40](https://github.com/richwklein/agingdeveloper/issues/40), and [PR #803](https://github.com/richwklein/agingdeveloper/pull/803).
- [PR #1010](https://github.com/richwklein/agingdeveloper/pull/1010) and [commit `6c11d36`](https://github.com/richwklein/agingdeveloper/commit/6c11d36): restored the top-level `content/` directory and added its license.
- [PR #1153](https://github.com/richwklein/agingdeveloper/pull/1153): realigned the image placeholder glob with `content/`.
- [Support for Guest Authors](https://agingdeveloper.com/article/2020-08-22-guest-authors) ([source](../../../content/article/2020/08-22-guest-authors/index.mdx)): current contribution layout, followed by historical implementation details.
