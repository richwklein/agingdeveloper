# ADR-0004: Use validated Astro collections for site content

## Status

Accepted, 2026-12-26.

## Context

Articles, author pages, feeds, and search consume the same publication metadata. They need consistent titles, attribution, images, categories, tags, and dates. Content errors should be caught before publication, and an author profile should remain consistent wherever that author appears.

The site stores content in Git and generates pages with Astro. Its content model should fit that workflow, support MDX articles and shared structured data, and give TypeScript consumers a validated contract. Contributors should be able to add an article and its images together, reference an existing author without repeating their profile, and add a small record such as a weekly quote without creating a new file. Each article also needs a stable public URL that does not depend on a hand-maintained field, and links already published elsewhere should keep working.

**Astro collections with schemas and references:** fit the chosen framework and provide validated metadata, typed access, and shared author identity.

## Decision

Use Astro content collections as the application-facing contract for articles, authors, site metadata, and quotes:

- **Storage:** choose storage by the shape of the data. An entry with a prose body, its own page, or its own images gets one MDX file in its own folder, loaded with Astro's glob loader. Short structured records without a body that are edited as a set go in one JSON array under `content/data/`, loaded with Astro's file loader. Do not split small records into a file each, and do not put long prose in JSON.
- **Articles:** store MDX at `content/article/<year>/<MM-DD-slug>/index.mdx`, with its images in the same folder. Load entries with Astro's glob loader.
- **Article identity:** derive each article's ID from its folder path, so `content/article/2020/08-22-guest-authors/index.mdx` becomes `2020-08-22-guest-authors` and is served at `/article/2020-08-22-guest-authors`. Do not add a frontmatter slug. Treat a published article's folder name as its permanent URL. If it must move, add a permanent redirect in `astro.config.ts` in the same change and confirm on a deploy preview that the old URL redirects.
- **Authors:** store shared profiles in `content/data/author.json` and load them with Astro's file loader. Each article's `author` field references one author entry through `reference('author')`.
- **Site metadata:** store shared publication settings in `content/data/site.json` and load them as a validated collection.
- **Quotes:** store the quote board in `content/data/quote.json`. `chalked` is the date a quote went up on the family chalkboard, not when its source was published or when the site published anything. Source metadata is optional because a quote's origin is often unknown.
- **Schemas:** define required fields, optional metadata, defaults, and transformations in `src/content.config.ts`, using Astro's Zod and image helpers. Require article titles, descriptions, author references, featured images, tags, and publication dates. Validate date strings and transform them into dates; normalize tags and categories through the existing schema transforms.
- **Consumers:** retrieve typed entries through Astro's collection APIs and shared utilities. Keep article ordering, filtering, and author lookup in those utilities so pages, feeds, and search use the same metadata and identities.
- **Component props:** use `CollectionEntry<'collectionName'>` from `astro:content` for props that represent collection entries, such as `article: CollectionEntry<'article'>` or `author: CollectionEntry<'author'>`. Prefer these schema-derived types over handwritten copies of collection shapes. Presentation-only components can take the specific values they need.

Follow this model for new content and consumers. Change the schema and affected entries together when the contract changes. Keep publication and guest-author policy in `CONTRIBUTING.md`; this decision governs content structure and access. A CMS or a new relationship such as article series requires its own explicit design rather than an implicit extension of this record.

## Consequences

- Invalid metadata and unresolved references can prevent publication. Schema changes require reviewing existing content as well as new articles.
- Renaming or moving a published article folder changes a public URL. Existing redirects keep older links, feeds, and external references working, so keep their keys even when the old paths contain spelling errors.
- A shared JSON array keeps routine additions to one file, but concurrent edits to it can conflict.
- A profile update applies to every consumer of that author entry. A first-time author needs a profile entry; later articles reuse the same identity.
- Shared queries give listings and feeds consistent ordering and filtering, but a change to those utilities can affect several routes at once.
- MDX supports embedded components. New article components need a compatible feed representation, as described in [ADR-0006](0006-render-full-content-feeds-with-astro.md).

## More information

- [Issues #86](https://github.com/richwklein/agingdeveloper/issues/86) and [#87](https://github.com/richwklein/agingdeveloper/issues/87); [PR #607](https://github.com/richwklein/agingdeveloper/pull/607).
- [Support for Guest Authors](https://agingdeveloper.com/article/2020-08-22-guest-authors) ([source](../../../content/article/2020/08-22-guest-authors/index.mdx)): current contribution steps, followed by Gatsby details marked as historical.
- [Issue #573](https://github.com/richwklein/agingdeveloper/issues/573) and [PR #753](https://github.com/richwklein/agingdeveloper/pull/753): replaced frontmatter slugs with path-derived IDs. [Issues #138](https://github.com/richwklein/agingdeveloper/issues/138) and [#578](https://github.com/richwklein/agingdeveloper/issues/578) and [PR #706](https://github.com/richwklein/agingdeveloper/pull/706): redirect and trailing-slash history.
- [Astro launch article](../../../content/article/2024/08-16-astro-launch/index.mdx) and [PR #668](https://github.com/richwklein/agingdeveloper/pull/668).
- [From Chalkboard to Screen](https://agingdeveloper.com/article/2024-12-11-quote-board) ([source](../../../content/article/2024/12-11-quote-board/index.mdx)), [issue #620](https://github.com/richwklein/agingdeveloper/issues/620), [PR #715](https://github.com/richwklein/agingdeveloper/pull/715), and [PR #823](https://github.com/richwklein/agingdeveloper/pull/823): the quote board and its optional source metadata.
- Open [issue #574](https://github.com/richwklein/agingdeveloper/issues/574) describes possible series support; it is not part of the current schema.
