# Application Architecture

**Visual & structural foundation:** Completed and accepted (`frontend-foundation-v1.0.0`). See [foundation-acceptance.md](../foundation-acceptance.md).  
**Functional foundation:** Completed and accepted (`functional-foundation-v1.0.0`). See [functional-foundation/acceptance.md](../functional-foundation/acceptance.md).

## Purpose

Production frontend foundation for Arkah Lighting. Scope is limited to:

1. Application Architecture
2. Design System
3. Component Registry

Business screens, auth workflows, and transactional modules remain out of scope for the visual foundation. Application-wide technical foundations (state, API, forms, errors, env) are documented in [Functional Foundation](../functional-foundation/README.md).

## Technology baseline

| Layer             | Choice                                                      |
| ----------------- | ----------------------------------------------------------- |
| Framework         | Next.js App Router                                          |
| Language          | TypeScript (strict)                                         |
| Styling           | Tailwind CSS v4 + CSS variables                             |
| Components        | shadcn/ui `base-nova` + Base UI                             |
| Variants          | class-variance-authority                                    |
| Class merge       | `cn`                                                        |
| Icons             | lucide-react (Hugeicons only if approved extracts need it)  |
| Theme             | next-themes (`defaultTheme="dark"`, `enableSystem={false}`) |
| Server state      | TanStack Query                                              |
| Forms             | React Hook Form + Zod + `@hookform/resolvers`               |
| HTTP              | Native Fetch (`src/lib/api`)                                |
| Docs              | Storybook                                                   |
| Unit / a11y tests | Vitest + Testing Library + axe                              |
| Package manager   | pnpm (pinned via `packageManager`)                          |

Playwright is intentionally excluded.

## Folder structure (Stage 01)

```text
src/
  app/                 # App Router entry, boundaries, globals
  providers/           # Theme + AppProviders (QueryClient)
  config/              # Typed public environment configuration
  lib/                 # Shared utilities, api, query, forms, errors, url
  components/          # Approved component registry
  stories/             # Storybook docs (Foundations → Infrastructure → Layouts)
docs/
  architecture/        # This document set
  design-system/       # Stage 02 docs
  component-registry/  # Stage 03 docs
  functional-foundation/ # State, API, forms, errors, env
.storybook/
public/
```

Empty speculative directories are avoided. Feature modules (IAM, CRM, …) are added when implemented.

## Dependency direction

```text
design tokens (CSS)
  → primitives (components/ui)
  → composites / data-display / layout
  → erp presentation extracts
  → future feature modules (out of foundation scope)
```

No circular imports between registry layers. Feature business logic stays outside the Component Registry.

## Environment

See `.env.example` and [environment.md](../functional-foundation/environment.md). Public app identity + API base URL only. No secrets.

## Verification scripts

- `pnpm typecheck`
- `pnpm lint`
- `pnpm format:check`
- `pnpm test`
- `pnpm build`
- `pnpm build-storybook`
