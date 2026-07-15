## ADDED Requirements

### Requirement: Controller-Service-Repository layering
Each `apps/api` feature module SHALL be structured as a Controller (routing + DTO validation), a Service (business logic), and a Repository (data access), with Controllers never calling `supabase-js` directly and Services never handling HTTP concerns directly.

#### Scenario: Controller delegates to a service
- **WHEN** an `apps/api` controller handles an incoming request
- **THEN** it validates the request shape and delegates business logic to a Service, performing no direct database access itself

#### Scenario: Service delegates data access to a repository
- **WHEN** a Service needs to read or write data
- **THEN** it calls a Repository rather than invoking `supabase-js` directly

### Requirement: One repository per aggregate, not per table
Repositories SHALL be defined per feature module/aggregate (e.g. `UsersRepository`, `NotificationsRepository`), not generated per database table, and SHALL NOT use a generic repository-factory abstraction.

#### Scenario: Repository scoped to a module's aggregate
- **WHEN** a new feature module is added
- **THEN** it defines at most one repository responsible for that module's aggregate, rather than one repository per underlying table

### Requirement: Services depend on repository interfaces
Services SHALL depend on a repository interface/abstraction (injected via NestJS DI) rather than a concrete `supabase-js`-backed implementation, so that a Service can be tested with a substitute repository.

#### Scenario: Service under test uses a substitute repository
- **WHEN** a Service is unit tested
- **THEN** a test double implementing the repository interface can be injected in place of the real `supabase-js`-backed repository, without modifying the Service's code
