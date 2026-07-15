## ADDED Requirements

### Requirement: Server-side OpenRouter module
`apps/api` SHALL provide an `OpenRouterModule` exposing LLM orchestration to Services, and the OpenRouter API key SHALL only be referenced in server-side configuration.

#### Scenario: Service calls OpenRouter via the module
- **WHEN** a Service needs an LLM completion
- **THEN** it calls the `OpenRouterModule`'s exported service rather than calling the OpenRouter API directly or duplicating HTTP client setup

#### Scenario: OpenRouter API key not exposed to clients
- **WHEN** the built `apps/web` or `apps/mobile` client bundle is inspected for environment variable references
- **THEN** the OpenRouter API key is not present
