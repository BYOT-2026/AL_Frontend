# Dependency Decisions

## Added (runtime)

| Package                 | Purpose                                |
| ----------------------- | -------------------------------------- |
| `@tanstack/react-query` | Server state cache, queries, mutations |
| `react-hook-form`       | Form state and submission lifecycle    |
| `zod`                   | Runtime validation + schema inference  |
| `@hookform/resolvers`   | Bridge Zod schemas into RHF            |

Installed with the pinned pnpm toolchain; lockfile updated.

## Retained

React, Next.js, TypeScript, Base UI, shadcn base-nova, Tailwind CSS, next-themes, Sonner, Storybook, Vitest.

## Explicitly not added

| Package                        | Reason                                         |
| ------------------------------ | ---------------------------------------------- |
| Zustand / Redux                | No complex global client state requirement yet |
| Axios                          | Fetch covers current needs                     |
| Extra form/validation libs     | RHF + Zod is sufficient                        |
| URL state libraries            | Next.js search params + small helpers          |
| Auth libraries / Supabase Auth | Custom JWT planned; IAM owns auth              |

## Coding standards note

Stage 01 coding standards forbade state/API/form frameworks until approved. This Functional Foundation phase **approves** the four packages above.
