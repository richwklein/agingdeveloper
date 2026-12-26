# ADR-0011: Prefer native browser interactions and document navigation

## Status

Accepted, 2026-12-26.

## Context

The site needs only a few interactions: search, a theme switcher, a scroll-to-top control, and transitions between pages. Each page's scripts, including analytics and the theme bootstrap, assume they run once on a fresh document load. Client-side routing would break that assumption and require a lifecycle for reinitializing them after every navigation.

Browsers now provide much of what used to need custom JavaScript: cross-document view transitions, popovers, anchor positioning, scroll-driven animation, and the `<search>` element. Using them keeps client code small, and older browsers can fall back to plain navigation and static positioning without losing content.

## Decision

Keep ordinary document navigation and use native platform features before custom JavaScript:

- **Navigation:** do not add a client-side router such as Astro's `ClientRouter`. Every navigation loads a new document.
- **Transitions:** use CSS cross-document view transitions, enabled only under `prefers-reduced-motion: no-preference`. Give shared elements, such as an article's card and hero image, a matching transition name that is unique on each page, and keep the site header's transition identity distinct.
- **Platform features:** prefer semantic HTML and CSS: a `#top` anchor for scrolling, scroll-driven reveal, a `<search>` region, a manual popover for results, and CSS anchor positioning. Guard newer features with `@supports` and provide a fallback, such as an `IntersectionObserver` for scroll reveal.
- **Scripts:** keep remaining behavior in small custom elements that attach and clean up their listeners in their lifecycle callbacks. Handle keyboard behavior, focus, and announcements explicitly, since native popovers and positioning do not provide them.
- **Fallbacks:** content and navigation work without JavaScript and without the newer features. Transitions do not need to look the same in every browser.

Adding client-side routing requires revisiting this decision, along with the analytics, theme, and custom element initialization it would affect.

## Consequences

- Each page load initializes its own scripts, with no router lifecycle to manage, but every navigation fetches a full document.
- Browser support varies, so fallbacks need checking in real browsers as well as DOM unit tests.
- Duplicate transition names on a page cancel the transition, so changes to image identity or layout must keep names unique.
- Accessibility behavior remains the site's responsibility even where the platform provides the interaction.

## More information

- [PR #1158](https://github.com/richwklein/agingdeveloper/pull/1158) and [commit `8d77cc0`](https://github.com/richwklein/agingdeveloper/commit/8d77cc0): cross-document view transitions in place of `ClientRouter`.
- [PR #1161](https://github.com/richwklein/agingdeveloper/pull/1161): header stacking during view transitions. [PR #1163](https://github.com/richwklein/agingdeveloper/pull/1163): platform CSS and HTML features in interactive components.
- [Astro launch article](../../../content/article/2024/08-16-astro-launch/index.mdx): the original preference for small custom-element interactions.
- [ADR-0008](0008-build-client-search-with-fuse.md) and [ADR-0010](0010-persist-a-system-aware-theme.md): the search and theme behavior that relies on fresh document loads.
