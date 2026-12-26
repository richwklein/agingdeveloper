# ADR-0002: Use Gatsby, React, and Material UI to learn and build the site

## Status

Accepted, 2026-12-26.

Historical implementation: replaced by the Astro migration documented in [ADR-0003](0003-use-astro-typescript-and-tailwind.md) on August 16, 2024.

## Context

The original site was a learning project as well as a personal publication. The July 2020 stack article explicitly says React and GraphQL were technologies the author wanted to learn. Pelican was already familiar; an Eleventy branch existed, but its templates felt too similar to prior tools. Writing every React component from scratch also became unnecessary work.

The repository starts with a Gatsby starter in March 2019. This ADR covers both the original choice and the December 31, 2023 Gatsby 5 rebuild, since the rebuild kept the same stack. The rebuild article's frontmatter says December 1, 2023, while its directory and merged PR are dated December 31; the merge is the implementation anchor.

### Options considered

- **Pelican:** rejected in the original account because Python and its workflow offered less learning value.
- **Eleventy:** tried on a branch, then set aside because its templates were too familiar.
- **Handwritten React components:** replaced by Material UI to reduce work while still learning React.
- **Astro or Eleventy in 2023:** reconsidered for static HTML; Gatsby 5's partial hydration initially seemed promising enough to justify continuing the rebuild.

## Decision

Historically, use Gatsby's React and GraphQL model to build pages, with Material UI providing components and styling. In 2023, rebuild from Gatsby 2 to Gatsby 5 while investigating partial hydration, add component tests, and retain stable React releases when experimental partial hydration could not be built locally.

Partial hydration was investigated but never adopted. This decision no longer governs new work.

## Consequences

- The original implementation provided the intended React and GraphQL learning experience.
- Major Gatsby, Material UI, MDX, and module-system changes created significant maintenance work, documented in the rebuild article.
- Gatsby 5 did not deliver the intended partial-hydration outcome. That gap led to the Astro migration.

## More information

- [Workflow, Tech Stack, and False Starts](https://agingdeveloper.com/article/2020-07-26-false-start) ([source](../../../content/article/2020/07-26-false-start/index.mdx)).
- [Rebuilding with Gatsby](https://agingdeveloper.com/article/2023-12-31-gatsby-rebuild) ([source](../../../content/article/2023/12-31-gatsby-rebuild/index.mdx)): partial hydration, testing, module-system problems, and trimmed features.
- [Issue #350](https://github.com/richwklein/agingdeveloper/issues/350), [issue #581](https://github.com/richwklein/agingdeveloper/issues/581), and [PR #554](https://github.com/richwklein/agingdeveloper/pull/554).
