# ADR-0012: Generate SEO and structured data from content

## Status

Accepted, 2026-12-26.

## Context

Search engines and social previews read a page's metadata, not its layout. Articles, author profiles, listings, and breadcrumbs each need canonical URLs, sharing metadata, and structured data that describe what the page shows. That metadata should come from the same validated content as the visible page, so the two cannot disagree, and every route should build URLs and dates the same way. The site is static, so all of it has to be in the generated HTML.

## Decision

Generate page metadata at build time from collection data through shared Astro SEO components:

- **Components:** render canonical URLs, Open Graph and card metadata, and JSON-LD for the site, articles, author profiles, breadcrumbs, and collection pages through the components in `src/components/seo/`. Pages pass their content into the layout's `seo` slot rather than writing metadata by hand.
- **Collections:** describe category, tag, archive, and author listings as a `CollectionPage` with an `ItemList` of the entries actually shown on that page, using one-based positions, names, and absolute URLs. Reference articles by name and URL rather than embedding full article objects.
- **URLs:** build every absolute URL with `buildUrl` from Astro's `site` setting. Local development uses localhost; every other build, including deploy previews, uses the production origin so canonical URLs always point at the live site.
- **Sitemap:** list every public page in a sitemap on the same origin, referenced from `robots.txt` and the layout. Do not add modification dates the content does not support.

Follow this approach for new pages and metadata. Adding a new structured-data type should reuse the shared components rather than inline JSON-LD in a page.

## Consequences

- Search and sharing consumers get metadata directly in the HTML. Frontmatter quality affects every consumer, so schema and content changes must be checked together.
- Pagination metadata must reflect the displayed slice, not the whole collection.
- Moving an article changes its canonical URL and every structured link to it, as described in [ADR-0004](0004-model-content-with-validated-collections.md).
- Valid structured data does not guarantee that search engines index it or show rich results.

## More information

- Issues [#45](https://github.com/richwklein/agingdeveloper/issues/45), [#128](https://github.com/richwklein/agingdeveloper/issues/128), and [#577](https://github.com/richwklein/agingdeveloper/issues/577): canonical, article, and social metadata.
- [Issue #628](https://github.com/richwklein/agingdeveloper/issues/628), [PR #1008](https://github.com/richwklein/agingdeveloper/pull/1008), and [commit `34dcac5`](https://github.com/richwklein/agingdeveloper/commit/34dcac5): collection structured data.
- [PR #1165](https://github.com/richwklein/agingdeveloper/pull/1165): removed unused site props from the SEO components.
- [Issue #582](https://github.com/richwklein/agingdeveloper/issues/582): accurate sitemap metadata.
