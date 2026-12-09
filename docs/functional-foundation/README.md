# Functional Foundation

**Status:** Completed and accepted  
**Baseline tag:** `functional-foundation-v1.0.0`  
**Scope:** Application-wide technical foundations for state, API, forms, errors, and environment configuration  
**Out of scope:** IAM screens, AuthProvider, JWT storage/refresh, business modules

Formal acceptance: [acceptance.md](./acceptance.md)

## Documents

| Document                                                       | Purpose                               |
| -------------------------------------------------------------- | ------------------------------------- |
| [acceptance.md](./acceptance.md)                               | Formal acceptance and closure         |
| [overview.md](./overview.md)                                   | Goals, boundaries, folder map         |
| [state-management.md](./state-management.md)                   | State categories + ownership matrix   |
| [tanstack-query.md](./tanstack-query.md)                       | QueryClient defaults and conventions  |
| [api-integration.md](./api-integration.md)                     | Fetch client + service conventions    |
| [form-management.md](./form-management.md)                     | RHF + Zod + registry FormField        |
| [error-handling.md](./error-handling.md)                       | Classification, presentation, logging |
| [environment.md](./environment.md)                             | Typed public env configuration        |
| [providers.md](./providers.md)                                 | Provider composition                  |
| [dependencies.md](./dependencies.md)                           | Dependency decisions                  |
| [security.md](./security.md)                                   | Security considerations               |
| [testing.md](./testing.md)                                     | Testing conventions                   |
| [known-limitations.md](./known-limitations.md)                 | Explicit limitations                  |
| [iam-outstanding-decisions.md](./iam-outstanding-decisions.md) | Open backend / IAM contract items     |
| [verification.md](./verification.md)                           | Verification report                   |

Storybook section: **Infrastructure** (`src/stories/Infrastructure`).
