# Application Architecture

**Foundation status:** Completed and accepted (`frontend-foundation-v1.0.0`). See [foundation-acceptance.md](../foundation-acceptance.md).

## Purpose

Production frontend foundation for Arkah Lighting. Scope is limited to:

1. Application Architecture
2. Design System
3. Component Registry

Business screens, auth, APIs, and transactional logic are out of scope for this foundation.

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
| Docs              | Storybook                                                   |
| Unit / a11y tests | Vitest + Testing Library + axe                              |
| Package manager   | pnpm (pinned via `packageManager`)                          |

Playwright is intentionally excluded.

## Folder structure (Stage 01)

```text
src/
  app/                 # App Router entry, boundaries, globals
  providers/           # Theme (and future UI-only providers)
  lib/                 # Shared utilities (cn, later format/status)
  stories/             # Storybook docs (Foundations → Layouts)
docs/
  architecture/        # This document set
  design-system/       # Stage 02 docs
  component-registry/  # Stage 03 docs
.storybook/
public/                # Branding/backgrounds arrive in Stage 02
```

Folders for `components/ui`, `composite`, `data-display`, `erp`, `layout`, `styles`, `fonts`, `hooks`, `config`, and `types` are created when the first real file is added (Stage 02/03). Empty speculative directories are avoided.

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

See `.env.example`. Only public app identity variables are defined. No secrets.

## Verification scripts

- `pnpm typecheck`
- `pnpm lint`
- `pnpm format:check`
- `pnpm test`
- `pnpm build`
- `pnpm build-storybook`
