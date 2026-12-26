# ADR-0007: Gate Google Analytics on production builds

## Status

Accepted, 2026-12-26.

## Context

The site uses analytics to see how readers find and use it. Those numbers should reflect real readers only, so local runs and deploy previews should not send data. Analytics should stay out of the way: reading an article must not depend on a tracking script loading, and adding analytics should not pull an SDK or extra client code into the site.

Other providers have been considered. Issue #372 looked for a replacement for Google Analytics and found none worth switching to, and the Umami article documents a local proof of concept that did not reach production. Google Analytics 4 remains the provider.

## Decision

Use Google Analytics 4, loaded only in production builds:

- **Provider:** load Google's `gtag` script directly. Do not add an analytics SDK package.
- **Gating:** render the tracking scripts only when `DEPLOY_CONTEXT` is `production` and `ANALYTICS_TRACKING_ID` is set. Development and preview builds omit them even if an ID is present.
- **Placement:** render the scripts once in the shared layout so every page follows the same rule. Do not add tracking calls to individual components.
- **Configuration:** declare `ANALYTICS_TRACKING_ID` as an optional public client variable in the Astro environment schema and supply it through the build workflow. The ID is public configuration, not a secret. Insert it into the inline script as JSON.

Follow this rule for any change that touches analytics. `test/layouts/Layout.test.ts` covers production with an ID, production without one, and non-production builds. Switching providers, adding a second one, adding custom events, or adding consent handling requires revisiting this decision.

## Consequences

- Preview and local traffic stay out of the production analytics data.
- A missing production ID silently produces no script, so the deployment variable has to be kept in place.
- Production pages depend on Google's external script for analytics, but not for reading.
- A provider change touches the layout, environment schema, build workflow, and tests together.

## More information

- [Issue #372 closing comment](https://github.com/richwklein/agingdeveloper/issues/372#issuecomment-1868581497), [issue #575](https://github.com/richwklein/agingdeveloper/issues/575), and [issue #678](https://github.com/richwklein/agingdeveloper/issues/678).
- [How to Add Privacy-Focused Analytics to Your Site with Umami](https://agingdeveloper.com/article/2024-11-03-umami) ([source](../../../content/article/2024/11-03-umami/index.mdx)) and [PR #712](https://github.com/richwklein/agingdeveloper/pull/712): the Umami proof of concept. The article is a tutorial, not site configuration.
- [PR #850](https://github.com/richwklein/agingdeveloper/pull/850) and [commit `3182783`](https://github.com/richwklein/agingdeveloper/commit/3182783): deployment-context corrections.
