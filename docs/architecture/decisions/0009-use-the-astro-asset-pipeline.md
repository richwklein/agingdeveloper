# ADR-0009: Use Astro assets with responsive images and blur placeholders

## Status

Accepted, 2026-12-26.

## Context

Articles, cards, and profiles are image-heavy, so image weight drives page performance. Readers should download images sized for their layout, the main image on a page should load first, and the page should show a soft preview while an image loads rather than an empty box. Fonts should be self-hosted and load only on the pages that use them.

Image handling should be consistent across components, and none of it should be able to break publication: a missing placeholder should degrade to an ordinary image. Gatsby provided blur placeholders out of the box; after the Astro migration the site rebuilt them on top of Astro's asset pipeline.

## Decision

Deliver site images and fonts through Astro's asset pipeline:

- **Images:** render site images through the shared `ImageResponsive` wrapper around Astro's `Image` component. Configure the constrained layout and breakpoints globally, set `sizes` explicitly where a card layout needs it, and use a fixed layout for avatars. Default quality to 60, give the page's main image priority, and keep other images at low fetch priority.
- **Placeholders:** generate a small blurred data URL from each local source image with Sharp at build time, cached by source file and transformation options. Clear it with a bundled script once the image loads or fails. Do not use inline `onload` or `onerror` handlers, so a stricter Content Security Policy can block inline script. If a placeholder cannot be generated, return no placeholder and render the image normally.
- **Image service:** let the Netlify adapter serve transformed images.
- **Fonts:** load fonts with Astro's npm font provider with remote fetching disabled. Preload the main body font globally, and load page-specific fonts, such as the home page's chalk font, only on the pages that use them.

Use the wrapper for new images rather than calling Astro's `Image` directly. Feed images follow their own plain representation in [ADR-0006](0006-render-full-content-feeds-with-astro.md). Placeholder source lookup depends on the `content/` root from [ADR-0005](0005-separate-content-and-code-licenses.md), so a content move must update it. Replacing the image service, dropping placeholders, or loading fonts from a remote CDN requires revisiting this decision.

## Consequences

- Accurate sizes and selective priority reduce transfer, but a layout change must update `sizes` alongside its CSS.
- Placeholder generation adds build work and a disposable `.cache/image-placeholders` cache. A placeholder failure is silent, so a broken source lookup can go unnoticed without tests that cover the content root.
- The Netlify image service is a host-specific dependency to review during any hosting change.
- Self-hosted fonts add build output but remove third-party font requests.

## More information

- [Astro launch article](../../../content/article/2024/08-16-astro-launch/index.mdx): placeholders lost in the migration.
- [Issue #683](https://github.com/richwklein/agingdeveloper/issues/683) and [PR #872](https://github.com/richwklein/agingdeveloper/pull/872): reusable blur placeholders.
- [PR #862](https://github.com/richwklein/agingdeveloper/pull/862): fonts in the asset pipeline.
- [PR #1152](https://github.com/richwklein/agingdeveloper/pull/1152), [PR #1153](https://github.com/richwklein/agingdeveloper/pull/1153), and [commit `49ba564`](https://github.com/richwklein/agingdeveloper/commit/49ba564): responsive defaults, bundled placeholder cleanup, the content-root fix, and the home-page-only chalk font.
- [Issue #1149](https://github.com/richwklein/agingdeveloper/issues/1149): the planned Content Security Policy and other security headers.
