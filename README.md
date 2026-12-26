# The Aging Developer

[![Netlify Status](https://api.netlify.com/api/v1/badges/9fff03eb-d9c8-48d1-887d-11aea21246cd/deploy-status)](https://app.netlify.com/sites/agingdeveloper/deploys)

[The Aging Developer](https://agingdeveloper.com/) is the personal site of Richard Klein, for growing old in the software development community. It has articles about building software, the tools around it, and life outside of work, plus a weekly chalkboard quote.

This repository holds both the site's code and its content. Use it to see how the site works, run it on your own machine, reuse the code in your own projects, or report a problem. The site is built with [Astro](https://astro.build/), [TypeScript](https://www.typescriptlang.org/), and [Tailwind CSS](https://tailwindcss.com/), and deploys to [Netlify](https://www.netlify.com/).

## License

You're free to copy, modify, and distribute the site's code under the [MIT license](./LICENSE). The libraries it depends on are MIT, OFL-1.1, or Apache-2.0 licensed.

The articles, images, and data in [`content/`](./content/) are licensed under [Creative Commons Attribution-ShareAlike 4.0 International](https://creativecommons.org/licenses/by-sa/4.0/) unless a file says otherwise. You can share and adapt them as long as you give credit and release your changes under the same license. [`content/LICENSE.md`](./content/LICENSE.md) spells this out for that directory.

Because of that split, code and content live in separate top-level directories. Code lives in `src/`, `test/`, `.github/`, and the repository root. Published content lives in `content/`.

## Run it locally

Before you start, you need:

- [Git](https://git-scm.com/)
- [asdf](https://asdf-vm.com/guide/getting-started.html), or Node.js and pnpm at the versions pinned in [`.tool-versions`](./.tool-versions)

Clone the repository, install the pinned tools and dependencies, and start the dev server:

```shell
git clone https://github.com/richwklein/agingdeveloper.git
cd agingdeveloper
asdf plugin add nodejs
asdf plugin add pnpm
asdf install
pnpm install
pnpm run dev
```

Open <http://localhost:4321> to see the site. If you installed Node.js and pnpm another way, skip the `asdf` lines.

## Scripts

```shell
pnpm run dev            # start the dev server
pnpm run build          # type-check with astro check, then build into dist/
pnpm run preview        # run the site with the Netlify CLI (netlify dev)
pnpm run preview:build  # build, then run netlify dev
pnpm run test           # run the unit tests
pnpm run test:coverage  # run the unit tests with coverage
pnpm run lint:fix       # fix lint issues with ESLint
pnpm run format:fix     # format files with Prettier
pnpm run verify         # lint, format check, tests, and build: the same checks CI runs
pnpm run clean          # remove .astro, dist, and node_modules
```

## Documentation

- [`docs/architecture/`](./docs/architecture/index.md): architecture decision records covering the site's choices, alternatives, and tradeoffs. Consult the decision index and individual records only when applicable to the task; agents should not load the set at session startup.
- [`CONTRIBUTING.md`](./CONTRIBUTING.md): commit and branch conventions, the guest author policy, content and code guidelines, and maintainer notes on build settings and dependency updates.
- [`CHANGELOG.md`](./CHANGELOG.md): release notes that release-please generates from commit messages.
- [`SECURITY.md`](./SECURITY.md): how to report a security vulnerability privately.
- [`CODE_OF_CONDUCT.md`](./CODE_OF_CONDUCT.md): the Contributor Covenant, which sets expectations for everyone taking part.
- [`AGENTS.md`](./AGENTS.md): instructions for AI coding agents working in this repository.

## Help and contributing

Found a bug or a typo, or have an idea for the site? Open a [GitHub issue](https://github.com/richwklein/agingdeveloper/issues). For a security problem, follow [`SECURITY.md`](./SECURITY.md) instead of opening a public issue.

To propose a change, read [`CONTRIBUTING.md`](./CONTRIBUTING.md) and open a pull request.

## Disclaimers

This code has been cleaned up and improved using Large Language Models (LLMs) to ensure better readability, maintainability, and functionality. Please review the code and test it in your environment before using it in production.
