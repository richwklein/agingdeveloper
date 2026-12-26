# ADR-0003: Use Astro, TypeScript, and Tailwind for the site

## Status

Accepted, 2026-12-26.

Historical reference: this stack replaces the Gatsby implementation recorded in [ADR-0002](0002-use-gatsby-react-and-material-ui.md). **Agents: do not follow this historical link or load ADR-0002 into context for current implementation tasks.**

## Context

The site primarily publishes articles, images, author profiles, and other content. It needs generated HTML that readers can use immediately, with a small amount of JavaScript for interactions. The stack should support fast local development, manageable builds, checked component interfaces, and straightforward access to repository content.

The previous stack's maintenance burden and unsuccessful partial-hydration experiment reinforced those requirements. Astro was chosen for its static output, development speed, native TypeScript support, and content collections. The choice was implemented in [PR #668](https://github.com/richwklein/agingdeveloper/pull/668) on August 16, 2024, and retained through subsequent upgrades.

### Options considered

- **Astro components, TypeScript, and Tailwind:** provide static templates, checked application code, and custom styling without requiring a React component runtime.
- **Gatsby, React, and Material UI:** preserved prior knowledge, but the attempted rebuild did not satisfy the static HTML and maintenance goals.
- **React components inside Astro:** supported by Astro, but retaining Material UI would also retain its React dependency. Astro components and Tailwind were selected instead.
- **Eleventy:** appeared in earlier evaluations; the sources do not show a fresh comparison when this stack was chosen.

## Decision

Use the following stack for the site:

- **Astro** generates static pages from Astro components and layouts. Render article content through the MDX integration.
- **TypeScript** defines component props, shared data types, and application logic. Run `astro check` before `astro build`.
- **Astro content collections** load and validate repository content and provide typed access to articles, authors, site metadata, and quotes.
- **Tailwind CSS** provides styling through the Vite integration, with shared styles and theme tokens in `src/styles/main.css`.
- **Small browser scripts and custom elements** implement the interactions that need JavaScript. Keep primary content and ordinary navigation usable without those scripts.

Follow these patterns for new work. The chosen stack uses Astro components and collection APIs. A new frontend framework or a change to server rendering requires revisiting this decision.

Keep compatible package versions in `package.json` and `pnpm-lock.yaml`. Hosting and deployment orchestration are covered separately; this decision governs the application stack.

## Consequences

- Content pages do not require React hydration, and collection queries do not require GraphQL. Client JavaScript remains limited to the interactions that need it.
- TypeScript checks component interfaces and application code before publication. Content schemas validate the data consumed by templates.
- Tailwind supports the site's custom design, but the project owns its component markup and styling rather than receiving a prebuilt component library.
- Framework upgrades still require reviewing content, asset, adapter, and test APIs. Fast builds are a reason for the choice; the launch article's timing is not a performance target.

## More information

- [Houston, We Have Liftoff](https://agingdeveloper.com/article/2024-08-16-astro-launch) ([source](../../../content/article/2024/08-16-astro-launch/index.mdx)): primary migration rationale.
- [Migration commit `12e888e`](https://github.com/richwklein/agingdeveloper/commit/12e888e).
- [PR #1005](https://github.com/richwklein/agingdeveloper/pull/1005): Astro 7 compatibility changes and retained architecture.
