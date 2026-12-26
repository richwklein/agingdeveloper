# ADR-0013: Build and deploy Netlify artifacts through GitHub Actions

## Status

Accepted, 2026-12-26.

## Context

Production should change only when a release is cut, so every live version of the site traces back to a tagged, reviewed revision. Pull requests that change the site should get a preview to review before merging, without spending deploys on forks, dependency bumps, or changes that do not affect the output. Build and deployment should run in the same CI system that already checks the code, so one pipeline owns the whole path from commit to live site.

The repository also follows the Astro repository template, whose shared workflows are audited for drift. Site-specific deployment needs to live beside those workflows rather than inside them.

## Decision

Build the site in GitHub Actions and deploy the resulting artifact to Netlify:

- **Artifact:** build a chosen revision once into an uploaded artifact, with its deployment context, through a reusable workflow. Deploy that artifact rather than rebuilding on Netlify.
- **Production:** deploy only from a published GitHub Release. Build and check out the release tag, build with the `production` context, and deploy with Netlify's production flag. Create releases with the release bot's App token, because a release created with `GITHUB_TOKEN` does not trigger other workflows.
- **Previews:** build pull requests from this repository with the `deploy-preview` context. Deploy the preview only when the change touches relevant paths, the author is not Dependabot, and the pull request has no `no-deploy` label. Comment the preview URL on the pull request.
- **Lighthouse:** audit the deployed URL after a successful deploy. Lighthouse reports on the live result; it does not gate deployment.
- **Separation:** keep deployment in site-specific workflows and one shared Netlify deploy action, separate from the template's build gate and release automation described in [ADR-0014](0014-align-tooling-and-releases-with-templates.md).

Deploying directly on merge, letting Netlify build from Git, or gating deployment on Lighthouse requires revisiting this decision.

## Consequences

- Production traces to a release tag and the artifact built from it, but publishing now depends on releases, the bot's credentials, artifact handling, and Netlify secrets.
- Merged changes are not live until a release is published.
- Documentation-only changes under `docs/` skip preview deploys, while changes under `content/` get one. Required checks still have to report a status when heavy work is skipped.
- Lighthouse findings arrive after the site is live, so a regression is fixed forward rather than blocked.

## More information

- [Issue #733](https://github.com/richwklein/agingdeveloper/issues/733), [PR #834](https://github.com/richwklein/agingdeveloper/pull/834), and [PR #850](https://github.com/richwklein/agingdeveloper/pull/850): moving builds and deploys into GitHub Actions.
- [PR #863](https://github.com/richwklein/agingdeveloper/pull/863): Lighthouse against deployed URLs.
- [PR #984](https://github.com/richwklein/agingdeveloper/pull/984) and [commit `a3294c0`](https://github.com/richwklein/agingdeveloper/commit/a3294c0): separating site deployment from template workflows.
- [ADR-0001](0001-publish-from-git-to-netlify.md): the static publishing model and Netlify host.
