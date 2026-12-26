# ADR-0001: Publish repository content as a static site on Netlify

## Status

Accepted, 2026-12-26.

## Context

The site began with two explicit goals: use the familiar workflow of reviewing Markdown in Git and let automated builds publish it, while learning unfamiliar frontend tools. The July 26, 2020 article describes an unsuccessful attempt to deploy to Bluehost over FTP with Travis CI. Hosting was purchased before the publishing workflow had been worked out.

Historical anchor: the July 2020 launch article. The August 2020 custom-domain article walks through Netlify domain setup using a second domain as an example; it does not describe today's registrar or DNS configuration.

### Options considered

- **Bluehost, FTP, and Travis CI:** explicitly attempted; the author could not get a satisfying deployment workflow working.
- **Netlify's Git workflow:** selected because it combined the desired publishing workflow with hosting and domain capabilities.
- **A database-backed CMS:** a retrospective comparison. It would provide browser-based editing, but would add an operating model absent from the repository. The sources do not document a CMS evaluation.

## Decision

Keep site code and content in the public GitHub repository, generate the site's pages statically, and host the result on Netlify at `https://agingdeveloper.com`. Content changes use the same pull-request workflow as code. Netlify remains the host after the framework change in [ADR-0003](0003-use-astro-typescript-and-tailwind.md).

The original Netlify-managed build mechanism has since been replaced by GitHub Actions in [ADR-0013](0013-deploy-release-artifacts-with-actions.md). This record covers the publishing model and host, not the build trigger or domain registrar.

Keep ordinary reading and navigation available as generated HTML. A server-rendered feature or a different host requires a new decision that inventories the generated endpoints and Netlify services it affects.

## Consequences

- Articles and application changes can be reviewed and reproduced together. Contributors need Git and MDX familiarity.
- Publishing requires a build and deployment, so edits do not appear immediately after changing a file.
- Netlify-specific image delivery, redirects, and deployment configuration need migration work if the host changes. Revisit this choice if hosting requirements exceed the static model.

## More information

- [Workflow, Tech Stack, and False Starts](https://agingdeveloper.com/article/2020-07-26-false-start) ([repository article](../../../content/article/2020/07-26-false-start/index.mdx)): primary account of the goals, failed deployment, and host selection.
- [Setting up a Custom Domain With Netlify](https://agingdeveloper.com/article/2020-08-08-custom-domain) ([repository article](../../../content/article/2020/08-08-custom-domain/index.mdx)): historical domain exercise, published with [PR #153](https://github.com/richwklein/agingdeveloper/pull/153).
- [PR #834](https://github.com/richwklein/agingdeveloper/pull/834): later replacement of Netlify's GitHub application as the build/deploy mechanism.
