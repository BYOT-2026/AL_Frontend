# Coding Standards

## Naming

| Kind               | Convention                                                |
| ------------------ | --------------------------------------------------------- |
| Folders / files    | `kebab-case` (`list-search-input.tsx`)                    |
| Components         | `PascalCase` exports matching purpose (`ListSearchInput`) |
| Hooks              | `use` + camelCase (`useMediaQuery`)                       |
| Types / interfaces | `PascalCase`; prefer `type` for unions/props aliases      |
| CSS tokens         | kebab semantic names (`--primary`, `--status-partial`)    |
| Env vars           | `NEXT_PUBLIC_*` for client-visible values only            |

## TypeScript

- `strict` mode is required.
- Prefer explicit prop types on exported components.
- Avoid `any`. Use `unknown` and narrow.
- Shared helpers live in `src/lib`.

## Imports

- Alias: `@/*` → `src/*`
- Prefer `@/components/...`, `@/lib/...`, `@/providers/...`
- Order: external packages → internal aliases → relative → styles
- Do not import feature modules into registry components.

## Components

- Server Components by default.
- Add `"use client"` only for interactivity, browser APIs, or theme hooks.
- Prefer composition over duplicate variants.
- Variants/sizes via CVA; do not invent sizes that V8 does not use (except approved Stage 03 additions).
- Use semantic tokens (`bg-background`, `text-muted-foreground`) — no ad-hoc hex in new code unless promoting an approved V8 colour into a token.

## Accessibility

- Visible `focus-visible` rings via tokens.
- Interactive controls must be keyboard reachable.
- Overlays require accessible titles (`DialogTitle`, `SheetTitle`, etc.).
- Prefer Base UI primitives for interactive behaviour.

## Errors and loading

- Route segments use `error.tsx` / `loading.tsx` where useful.
- User-facing errors are plain language; log details to the console in boundaries.

## Testing

- Colocate `*.test.ts(x)` next to units when practical.
- Storybook is the interactive contract for UI.
- Vitest + Testing Library + axe for component/unit checks.
- No Playwright in this foundation.

## Formatting and linting

- ESLint: Next core-web-vitals + TypeScript + Storybook + Prettier compatibility.
- Prettier formats TS/TSX/JS/JSON/MD/CSS.
- Run `pnpm format` before review; CI should use `pnpm format:check`.

## Dependencies

- pnpm only; lockfile committed; `packageManager` field pinned.
- Do not add overlapping libraries (second icon set, second toast, Radix alongside Base UI, etc.).
- Approved Functional Foundation packages: `@tanstack/react-query`, `react-hook-form`, `zod`, `@hookform/resolvers`.
- Do not add Zustand, Redux, Axios, extra form/validation libraries, auth SDKs, or Supabase Auth without explicit approval.
- Follow [Functional Foundation](../functional-foundation/README.md) for state/API/form/error/env conventions.

## Git

- Conventional, imperative commit subjects focused on why.
- Do not commit secrets, `.env.local`, or build artefacts.
- Do not modify the V8 reference project.
