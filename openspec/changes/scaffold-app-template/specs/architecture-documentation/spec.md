## ADDED Requirements

### Requirement: Root architecture decision log
The repository SHALL contain a root-level architecture decision log (`design.md`, serving as the project's `claude.md`) that records every significant architectural decision using a What/Why/How structure, and that states at its top that it must be read before starting new tasks and updated when new architectural decisions are made.

#### Scenario: Log documents an architectural decision
- **WHEN** a significant architectural choice is made (e.g. folder structure, middleware implementation, service pattern)
- **THEN** the decision log contains an entry for it with What, Why, and How sections

#### Scenario: Log states its own read/update convention
- **WHEN** the decision log is opened
- **THEN** its introductory text instructs the reader to consult it before new tasks and to update it after new architectural decisions

### Requirement: Prisma-exclusion rationale is documented prominently
The decision log SHALL include a dedicated entry explaining why Prisma was excluded in favor of `supabase-js`, including the Row-Level-Security-forwarding problem it avoids and the capabilities given up by not having Prisma (schema-as-source-of-truth, Prisma Migrate, and the Prisma query builder).

#### Scenario: Reader looks up why Prisma is absent
- **WHEN** a contributor searches the decision log for the reasoning behind excluding Prisma
- **THEN** they find an entry explaining both the problem avoided (manual RLS context-setting per query) and the trade-offs accepted (manual SQL migrations, less expressive query building, type drift risk)
