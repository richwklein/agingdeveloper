# ADR-0000: Record architecture decisions

## Status

Accepted, 2026-12-26.

## Context

The site's framework, publishing pipeline, content model, and operating conventions evolved over several years. Their rationale is scattered across issues, pull requests, commits, and published articles.

The maintainer's other projects already use Michael Nygard's format, numbered titles, and a distinction between decision records and longer design proposals.

The initial backfill records earlier decisions in ADR-0001 through ADR-0015. Subsequent ADRs document new architectural choices as they are made.

## Decision

Use the same Nygard core sections: **Status**, **Context**, **Decision**, and **Consequences**. Name files `NNNN-kebab-title.md` and titles `ADR-NNNN: Title`. Keep one substantial decision per record, beginning with this convention at ADR-0000.

Use the `adr-tools` CLI to create records and generate the committed [index](index.md). The root `.adr-dir` points to this directory. The repository pins adr-tools in [`.tool-versions`](../../../.tool-versions); install it through asdf. Create a record with `adr new <title>`, and regenerate the index after adding or retitling one:

```sh
adr generate toc > docs/architecture/decisions/index.md
pnpm run format:fix
```

Write a new ADR when proposing a substantial architectural choice, before implementing it. Describe the problem, options, chosen approach, and tradeoffs. Start at **Proposed** and change the status to **Accepted** when the maintainer approves the decision. The CLI's default Accepted scaffold must be changed to Proposed for unreviewed drafts. Link the applicable ADR from the pull request that implements it.

Once accepted, preserve a record's body as decision history. Change its status notice and link to a new ADR when superseding or amending it. New implementation learnings belong in the relevant issue, PR, or a separate explanation/design document. Longer proposals belong under `docs/architecture/design/`.

Add a **More information** section for source links. Do not add sections that list files to maintain or checklists that restate the decision; contributors and agents find the affected code by searching it, and such lists go stale as files move. When a rule cannot be seen in the code, such as a manual check after deployment or a test fixture to extend, state it in the Decision.

## Consequences

- Contributors can find the rationale and evidence without reconstructing the full project history.
- The format matches the maintainer's other projects, and the ADR CLI can list records and generate navigation.
- Architectural choices can be reviewed before implementation, with their rationale available to guide the work.
- Accepted history remains stable, at the cost of writing a new record when a meaningful decision changes.
- Records stay short and do not drift as files move. Lengthy implementation designs become separate documents rather than expanding an ADR.

## More information

- [Initial backfill guide](backfill-guide.md): provenance and source limitations specific to ADR-0001 through ADR-0015.
