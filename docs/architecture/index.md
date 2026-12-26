# Architecture

Architecture Decision Records explain the site's substantial choices and their tradeoffs. When a task involves an architectural choice, scan the [decisions index](decisions/index.md), then read only the applicable records, including their status and evidence. Agents should not load these documents at session startup or follow every linked record; routine work that does not affect an architectural decision can skip them.

[ADR-0000](decisions/0000-record-architecture-decisions.md) defines the Nygard format and lifecycle for new ADRs, written as architectural choices are proposed and made.

ADR-0001 through ADR-0015 were reconstructed in a one-time backfill. The [backfill guide](decisions/backfill-guide.md) explains the historical dates and source limitations for that initial batch.

Longer design proposals belong in `docs/architecture/design/` when needed. Keep their implementation exploration separate from accepted decision history, following the convention used in the maintainer's hh-site and Taskmato projects.
