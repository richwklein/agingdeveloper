# Initial ADR backfill guide

This guide applies only to the one-time backfill of ADR-0001 through ADR-0015. Those records reconstruct earlier decisions from GitHub issues, merged pull requests, commit history, published articles, and the implementation. They were recorded on December 26, 2026, against commit [`f8dfb46`](https://github.com/richwklein/agingdeveloper/commit/f8dfb4695d955d804915103a38e38f866e36f968). They document existing behavior and do not authorize new features.

Future ADRs document new architectural choices using the format and lifecycle in [ADR-0000](0000-record-architecture-decisions.md). This guide is historical context for the initial batch, not the workflow for new records. The [decision index](index.md) lists both the initial batch and subsequent ADRs.

## Reading the records

The date in a record's Status section is the date the retrospective draft was written. Each record separately identifies the historical event or period supported by its sources. A merge date establishes when code landed, not necessarily when the idea was first chosen. Article frontmatter, directory dates, and merge dates sometimes differ; the records note those differences instead of reconciling them.

The initial batch was drafted as **Proposed** for maintainer review of the reconstructed rationale. Approval is separate from implementation evidence: shipped code does not approve an explanation written after the fact. ADR-0002 and ADR-0003 both note that Astro replaced Gatsby. Each record's Status section gives its current approval state.

Sources establish different things: articles often explain motivation; issues describe requests and investigations; merged PRs and commits show adoption; current code establishes what remains in use. An open issue, an abandoned branch, or a tutorial alone is not an accepted decision. Alternatives labeled as retrospective comparisons are tradeoffs inferred from the implementation. They do not claim those options were weighed at the time.

The implementation plans describe how to preserve or extend decisions already implemented. Unchecked verification boxes are checks for future changes; they were not run while writing these records. Related open issues are linked where relevant, and the backfill adds no new work items.

## Historical implementation

Numbers group related decisions and are permanent identifiers, not a strict adoption timeline.

| ADR                                                       | Decision                                                       | Implementation   | Historical anchor                           |
| --------------------------------------------------------- | -------------------------------------------------------------- | ---------------- | ------------------------------------------- |
| [0001](0001-publish-from-git-to-netlify.md)               | Publish repository content as a static site on Netlify         | Current          | Workflow described July 2020                |
| [0002](0002-use-gatsby-react-and-material-ui.md)          | Use Gatsby, React, and Material UI to learn and build the site | Replaced by 0003 | Original stack; December 2023 rebuild       |
| [0003](0003-use-astro-typescript-and-tailwind.md)         | Use Astro, TypeScript, and Tailwind for the site               | Current          | August 16, 2024                             |
| [0004](0004-model-content-with-validated-collections.md)  | Use validated Astro collections for site content               | Current          | Author support in 2020; Astro in 2024       |
| [0005](0005-separate-content-and-code-licenses.md)        | Separate published content from code and its license           | Current          | August 2, 2026                              |
| [0006](0006-render-full-content-feeds-with-astro.md)      | Render full-content feeds through Astro                        | Current          | RSS in 2020; shared rendering December 2026 |
| [0007](0007-gate-google-analytics-on-production.md)       | Gate Google Analytics on production builds                     | Current          | GA4 in 2023–2024; context gate in 2026      |
| [0008](0008-build-client-search-with-fuse.md)             | Build client search with a static Fuse index                   | Current          | Direct integration April 5, 2026            |
| [0009](0009-use-the-astro-asset-pipeline.md)              | Use Astro assets with responsive images and blur placeholders  | Current          | April–December 2026                         |
| [0010](0010-persist-a-system-aware-theme.md)              | Persist a system-aware light or dark theme                     | Current          | April 18, 2026                              |
| [0011](0011-prefer-native-browser-interactions.md)        | Prefer native browser interactions and document navigation     | Current          | December 24–25, 2026                        |
| [0012](0012-generate-seo-from-content.md)                 | Generate SEO and structured data from content                  | Current          | 2020 onward; collections August 2026        |
| [0013](0013-deploy-release-artifacts-with-actions.md)     | Build and deploy Netlify artifacts through GitHub Actions      | Current          | March–July 2026                             |
| [0014](0014-align-tooling-and-releases-with-templates.md) | Align tooling and releases with the Astro repository template  | Current          | May–December 2026                           |
| [0015](0015-test-astro-rendering-and-client-behavior.md)  | Test rendered Astro output and client behavior with Vitest     | Current          | August 2024; strengthened December 2026     |

## Preserving the backfill

Keep source links and historical dates with these records. Once accepted, preserve their bodies and use status notices linking to new ADRs for amendments or supersession, as described in ADR-0000.
