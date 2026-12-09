# Functional Foundation — Overview

## Purpose

Establish minimal, scalable, reusable technical foundations so feature modules (starting with IAM) can share:

1. State management conventions
2. API integration (native Fetch)
3. Form management (React Hook Form + Zod)
4. Error handling
5. Environment configuration

This phase does **not** implement authentication, users, roles, profile screens, or backend contracts.

## Principles

- Preserve the accepted Application Architecture, Design System, and 54-component registry.
- Prefer React built-ins for local UI state.
- Prefer TanStack Query for server state.
- Prefer React Context for simple shared client state; defer Zustand until justified.
- Prefer Next.js search params for shareable URL state (no extra URL library).
- Prefer native Fetch over Axios.
- Avoid speculative abstractions and empty folders.
- Keep authentication transport hooks available but unimplemented until IAM.

## Folder map

```text
src/
  config/env.ts
  lib/
    api/          # Fetch client, types, normalized errors
    query/        # QueryClient factory + key helpers
    forms/        # RHF helpers, Zod primitives, focus helpers
    errors/       # Classification + safe logging
    url/          # Search-param serialization helpers
  providers/
    app-providers.tsx      # App QueryClientProvider
    query-provider.tsx     # Isolated provider for Storybook/tests
    theme-provider.tsx     # Existing (unchanged behaviour)
  stories/Infrastructure/  # Offline demos
docs/functional-foundation/
```

## Related architecture updates

- [Architecture overview](../architecture/overview.md)
- [Architectural decisions](../architecture/decisions.md)
- [Coding standards](../architecture/coding-standards.md)
