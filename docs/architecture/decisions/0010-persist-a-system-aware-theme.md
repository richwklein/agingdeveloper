# ADR-0010: Persist a system-aware light or dark theme

## Status

Accepted, 2026-12-26.

## Context

Readers should be able to read the site in light or dark mode. By default the site should follow the operating system's preference, and a reader who picks a theme should keep it on later visits. The chosen theme has to apply before the page paints, so readers never see a flash of the wrong colors. The preference belongs to the browser: the site has no accounts, and appearance should not need server rendering.

## Decision

Offer System, Light, and Dark, stored in the browser and applied before first paint:

- **Preference:** store an explicit choice as `light` or `dark` under the `theme` local-storage key. Represent System by the absence of the key, and follow `prefers-color-scheme`, including live system changes.
- **First paint:** apply the root `dark` class from a small inline script in the layout's `<head>`, before content renders.
- **Control:** use a native `select` inside the `theme-switcher` custom element to change the preference, update its icon, and react to system changes afterward. Hide the control when JavaScript is disabled.
- **Styling:** drive dark mode from the root `dark` class through Tailwind's `dark` variant and the theme tokens in `src/styles/main.css`. Prefer those tokens for colors that should change with the theme; fixed colors suit surfaces that look the same in both, such as the header and the chalkboard card.

The inline script and the custom element interpret the same key and values; change them together. Cross-device sync, account-backed preferences, or server-rendered appearance requires revisiting this decision.

## Consequences

- Returning readers keep an explicit theme across page loads, while System mode tracks the operating system.
- The theme logic exists in two places, the inline bootstrap and the custom element, and they can drift if only one is changed.
- The bootstrap must stay an inline script to avoid a flash. A future Content Security Policy needs to allow it, for example by hash.
- Every component needs readable contrast in both themes, not only the page background.

## More information

- [Issue #70](https://github.com/richwklein/agingdeveloper/issues/70): theme requirements.
- [PR #877](https://github.com/richwklein/agingdeveloper/pull/877) and [commit `1c9af27`](https://github.com/richwklein/agingdeveloper/commit/1c9af27): implementation. [PR #1164](https://github.com/richwklein/agingdeveloper/pull/1164): extracted the client logic for testing.
- [PR #1005](https://github.com/richwklein/agingdeveloper/pull/1005): a dark-mode pagination contrast regression found during a framework upgrade.
- [ADR-0011](0011-prefer-native-browser-interactions.md): ordinary document navigation reruns the head bootstrap on each page.
