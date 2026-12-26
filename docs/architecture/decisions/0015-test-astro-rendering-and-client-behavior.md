# ADR-0015: Test rendered Astro output and client behavior with Vitest

## Status

Accepted, 2026-12-26.

## Context

Framework and dependency upgrades are frequent, so regressions in rendered pages, metadata, feeds, and interactive behavior should be caught automatically before publication. Tests should exercise what readers actually get: the HTML Astro renders and the behavior of the small browser scripts, not only internal helpers. They should run quickly in CI without a browser farm, and coverage should reflect real assertions rather than a number to satisfy.

## Decision

Test with Vitest on Astro's own Vite configuration:

- **Rendering:** render Astro components and pages through the Astro Container API and assert on the output. Use snapshots where they help, alongside assertions for meaningful branches and generated metadata.
- **Content:** run tests against the mocked collections in `vitest.setup.ts`, not the real `content/` directory, so tests do not change when articles are added. Use fixtures for MDX and metadata edge cases.
- **Logic:** test shared utilities and endpoints directly.
- **Browser behavior:** keep interactive logic in utilities that small component scripts import, so it can be tested on its own. Default the suite to the Node environment, and opt individual browser-utility tests into `happy-dom`.
- **No browser driving:** do not add browser-driving harnesses such as Playwright, Puppeteer, Cypress, WebdriverIO, or Vitest's browser mode. Tests run in Node or `happy-dom`. Lighthouse CI drives a headless browser to audit deployed URLs, as described in [ADR-0013](0013-deploy-release-artifacts-with-actions.md); it is an audit, not a test harness.
- **Coverage:** enforce coverage floors in `vitest.config.ts` through the CI test workflow, and report coverage from a separate `workflow_run` workflow that tolerates a missing artifact. Change the floors deliberately, in that file.

Add behavior assertions for changed logic rather than restating implementation details. DOM simulation does not replace real-browser checks for accessibility, CSS features, animation, or navigation, so check those in a deploy preview. Adding a browser-driving harness requires revisiting this decision.

## Consequences

- Components, utilities, endpoints, and metadata are checked before publication. Snapshot changes still need review rather than automatic updates.
- Extracting browser logic into utilities makes lifecycle and event behavior testable, but `happy-dom` can differ from real engines.
- `pnpm run verify` runs the tests without coverage, so a passing local run does not mean the coverage floors pass. Run `pnpm run test:coverage` to check them.
- Mocked collections keep tests stable, but a real-content problem only shows up in the build.

## More information

- [Gatsby rebuild article](../../../content/article/2023/12-31-gatsby-rebuild/index.mdx): why the site added tests, and the cost of the old Jest setup.
- [Astro launch article](../../../content/article/2024/08-16-astro-launch/index.mdx): early Container testing limitations.
- [Issue #49](https://github.com/richwklein/agingdeveloper/issues/49), [issue #680](https://github.com/richwklein/agingdeveloper/issues/680), and [issue #587](https://github.com/richwklein/agingdeveloper/issues/587).
- [PR #1163](https://github.com/richwklein/agingdeveloper/pull/1163), [PR #1164](https://github.com/richwklein/agingdeveloper/pull/1164), and [commit `ba4b324`](https://github.com/richwklein/agingdeveloper/commit/ba4b324): extracted browser utilities and stronger coverage.
