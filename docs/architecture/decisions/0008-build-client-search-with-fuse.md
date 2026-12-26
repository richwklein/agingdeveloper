# ADR-0008: Build client search with a static Fuse index

## Status

Accepted, 2026-12-26.

## Context

Search is a primary way to find articles: the header offers it in place of deep navigation menus, and the 404 page uses it to help readers find content that moved. The site is static, with no server to answer queries, so search has to run in the browser against data generated at build time. That data should stay small, come from the same collection metadata as the rest of the site, and load only when someone searches. Reading and ordinary navigation must not depend on search.

Search first ran through the `astro-fuse` integration, which broke during the Astro 6 upgrade. [PR #853](https://github.com/richwklein/agingdeveloper/pull/853) replaced it with `fuse.js` used directly, so search no longer waits on a third-party integration's releases.

## Decision

Search articles in the browser with `fuse.js` and a static index generated at build time:

- **Index:** serve `/fuse.json` with each article's title, description, category, tags, and path, plus a serialized Fuse index. Article bodies are not indexed.
- **Library:** use `fuse.js` directly. Do not add a search integration wrapper, a hosted search service, or a server-side query endpoint.
- **Search keys:** define the searched fields once and share them between the build-time index and the browser, so the two cannot drift.
- **Client:** use one typeahead component for the header and the 404 page. Fetch the index on the first query, not on page load, and announce result counts through a live region. Keyboard and focus behavior follow [ADR-0011](0011-prefer-native-browser-interactions.md).
- **Without JavaScript:** hide the search controls. Articles stay reachable through ordinary links.

Follow this approach for search changes. Indexing article bodies, moving to a different search engine such as Pagefind, or adding a hosted or server-side search requires revisiting this decision.

## Consequences

- Search works on static hosting with no service to run, but the site owns the index construction and client code.
- The index grows with the article collection, and every reader who searches downloads all of it. Revisit the approach if its size becomes a problem.
- Metadata-only search keeps the index small, but a term that appears only in an article body is not found.

## More information

- [Issue #65](https://github.com/richwklein/agingdeveloper/issues/65), [issue #174](https://github.com/richwklein/agingdeveloper/issues/174), and [PR #725](https://github.com/richwklein/agingdeveloper/pull/725): search as primary discovery and on the 404 page.
- [PR #853](https://github.com/richwklein/agingdeveloper/pull/853) and [commit `29bcf45`](https://github.com/richwklein/agingdeveloper/commit/29bcf45): direct `fuse.js` integration. [PR #880](https://github.com/richwklein/agingdeveloper/pull/880) removed `astro-fuse`.
- [PR #860](https://github.com/richwklein/agingdeveloper/pull/860): responsive header search. [PR #1163](https://github.com/richwklein/agingdeveloper/pull/1163): native interaction rework.
- [Gatsby rebuild article](../../../content/article/2023/12-31-gatsby-rebuild/index.mdx): original intent to replace top-level navigation with search.
