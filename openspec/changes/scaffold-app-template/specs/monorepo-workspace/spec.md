## ADDED Requirements

### Requirement: Workspace layout
The repository SHALL be a single monorepo containing `apps/web`, `apps/api`, `apps/mobile`, and `packages/contracts` as workspace members, plus a top-level `tweaked-stack/` folder that is not a workspace member.

#### Scenario: Workspace member discovery
- **WHEN** the package manager resolves workspaces from the root manifest
- **THEN** `apps/web`, `apps/api`, `apps/mobile`, and `packages/contracts` are all resolved as workspace packages

#### Scenario: tweaked-stack is excluded from the workspace
- **WHEN** the package manager resolves workspaces from the root manifest
- **THEN** `tweaked-stack/` is not listed as a workspace member and contains no package manifest

### Requirement: Shared contracts package
`packages/contracts` SHALL be importable as a dependency from `apps/web`, `apps/api`, and `apps/mobile`, and SHALL export Zod schemas and the Supabase-generated `Database` type.

#### Scenario: Contracts imported from all three apps
- **WHEN** `apps/web`, `apps/api`, or `apps/mobile` import from `@repo/contracts` (or the workspace's chosen package name)
- **THEN** the import resolves to the same shared types and schemas without duplication

### Requirement: Cross-workspace task pipelines
The workspace SHALL define Turborepo pipelines for `dev`, `build`, `lint`, and `test` that run across all app workspaces, and `dev` SHALL start `apps/web`, `apps/api`, and `apps/mobile` concurrently with a single command.

#### Scenario: Single command starts all apps in development
- **WHEN** a developer runs the workspace's `dev` script from the repo root
- **THEN** the web, api, and mobile apps all start running without additional manual commands

### Requirement: tweaked-stack placeholder
The `tweaked-stack/` folder SHALL exist and contain only a `README.md` describing its future purpose (an app-layer-authorization variant without Supabase RLS); it SHALL NOT contain application code.

#### Scenario: Placeholder folder is present and empty of code
- **WHEN** the repository is scaffolded
- **THEN** `tweaked-stack/README.md` exists and no other files are present under `tweaked-stack/`

### Requirement: CI skeleton
A GitHub Actions workflow SHALL run lint, typecheck, and test tasks across the workspace on push and pull request events.

#### Scenario: CI runs on pull request
- **WHEN** a pull request is opened against the repository
- **THEN** the GitHub Actions workflow executes lint, typecheck, and test tasks for the affected workspaces
