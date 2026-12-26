# ADR-0006: Render full-content feeds through Astro

## Status

Accepted, 2026-12-26.

## Context

Feed readers are a primary way to follow the site, and subscribers should be able to read a whole article without leaving their reader. Feed items should show the same text, code, and images as the article page, so that new MDX components, syntax highlighting, or footnotes don't break the feed.

Feed readers also limit what they accept. Many strip scripts, iframes, and inline styles, resolve relative URLs poorly, and ignore responsive image markup. Some, like Feedly, hide an inline image whose URL matches the item's enclosure. Feed output needs its own representation of each article, built from the same source.

Full bodies dropped out of the feeds more than once when feeds were produced separately from pages, most recently when parsing raw MDX with `markdown-it` leaked JSX and diverged from the rendered article. [PR #1155](https://github.com/richwklein/agingdeveloper/pull/1155) moved feed bodies onto Astro's own MDX rendering.

## Decision

Generate RSS, Atom, and JSON Feed from the same article entries and compiled MDX that article pages use:

- **Rendering:** render each article's `Content` through the Astro Container API with the MDX renderer. Pass an explicit feed component map so components that need a feed form, such as images, get one.
- **Item content:** build each item from the description, the credited featured image, the LLM disclaimer when the article is enhanced, and the article body.
- **Sanitizing:** sanitize the rendered HTML with an explicit allowlist. Make link and image URLs absolute, convert embedded frames into links to their source, and keep only the restricted inline styles that syntax highlighting needs.
- **Images:** render plain `img` elements without `srcset`, placeholders, or lazy loading. Supply a JPEG enclosure with a matching MIME type, and use a different URL for the inline featured image than for the enclosure.
- **Formats:** serve all three formats from one shared feed object, with a correct content type for each. Netlify sets Atom's deployed content type through `public/_headers`.

Follow this approach for new article components and feed changes. Add each new article component to `test/fixtures/feed-article.mdx` so `test/utils/feed.test.ts` renders it, and check deployed feeds in a validator and a real reader after rendering changes. Feeds do not run client scripts or match every visual detail of the article pages. Producing feed bodies from anything other than the rendered MDX, or dropping full content, requires revisiting this decision.

## Consequences

- MDX components, code highlighting, and footnotes follow the site's renderer, so feed bodies stay in step with article pages.
- An article component that renders interactive or responsive markup needs its own entry in the feed component map, or a default that survives sanitizing.
- Sanitizing and URL rewriting run after rendering and must be tested together against real MDX.
- Full bodies and highlighting make the feeds larger than summary-only feeds. There is no size budget.

## More information

- [RSS is Dead, Long Live RSS](https://agingdeveloper.com/article/2021-05-17-rss-dead-long-live-rss) ([source](../../../content/article/2021/05-17-rss-dead-long-live-rss/index.mdx)): why the site favors subscriptions.
- Issues [#101](https://github.com/richwklein/agingdeveloper/issues/101), [#187](https://github.com/richwklein/agingdeveloper/issues/187), [#580](https://github.com/richwklein/agingdeveloper/issues/580), [#636](https://github.com/richwklein/agingdeveloper/issues/636), and [#1148](https://github.com/richwklein/agingdeveloper/issues/1148): earlier feed content problems.
- [PR #1155](https://github.com/richwklein/agingdeveloper/pull/1155) and [commit `a802e9b`](https://github.com/richwklein/agingdeveloper/commit/a802e9b): Container rendering.
- [PR #1082](https://github.com/richwklein/agingdeveloper/pull/1082): Feedly inline image and enclosure fix.
