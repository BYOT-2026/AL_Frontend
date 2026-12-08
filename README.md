# Arkah Lighting Frontend

Production frontend foundation for Arkah Lighting.

## Foundation status

| Scope                    | Stage | Status                 |
| ------------------------ | ----- | ---------------------- |
| Application Architecture | 01    | Completed and accepted |
| Design System            | 02    | Completed and accepted |
| Component Registry       | 03    | Completed and accepted |

**Baseline tag:** `frontend-foundation-v1.0.0`  
**Approved components:** 54 (see [inventory](docs/component-registry/inventory.md))

Formal closure: [docs/foundation-acceptance.md](docs/foundation-acceptance.md)

Application screens, authentication, APIs, and business modules remain out of scope until a later stage.

## Stack

Next.js (App Router), React, TypeScript, Tailwind CSS v4, shadcn/ui `base-nova` + Base UI, Storybook (`@storybook/nextjs-vite`), Vitest, pnpm.

## Development setup

```bash
pnpm install
pnpm dev
```

Requires Node.js compatible with Next.js 16 and pnpm (`packageManager` is pinned in `package.json`).

## Storybook

```bash
pnpm storybook
```

Open http://localhost:6006 — Foundations, Primitives, Composites, Data Display, ERP Components, and Layouts. Use the Docs tab for Autodocs usage guidance.

```bash
pnpm build-storybook
```

## Verification

```bash
pnpm typecheck
pnpm lint
pnpm format:check
pnpm test
pnpm test:interactions
pnpm test:a11y
pnpm build
pnpm build-storybook
```

## Documentation

| Area                            | Link                                                                                                                                                                                     |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Foundation acceptance           | [docs/foundation-acceptance.md](docs/foundation-acceptance.md)                                                                                                                           |
| Architecture                    | [docs/architecture/overview.md](docs/architecture/overview.md)                                                                                                                           |
| Design system                   | [docs/design-system/README.md](docs/design-system/README.md)                                                                                                                             |
| Component registry              | [docs/component-registry/README.md](docs/component-registry/README.md)                                                                                                                   |
| Component inventory (54)        | [docs/component-registry/inventory.md](docs/component-registry/inventory.md)                                                                                                             |
| Accessibility baseline          | [docs/component-registry/a11y-baseline.md](docs/component-registry/a11y-baseline.md)                                                                                                     |
| Corrective acceptance report    | [docs/component-registry/foundation-corrective-acceptance-report.md](docs/component-registry/foundation-corrective-acceptance-report.md)                                                 |
| Registry discrepancy register   | [docs/component-registry/discrepancy-register.md](docs/component-registry/discrepancy-register.md)                                                                                       |
| Stage 01 / 02 / 03 verification | [architecture](docs/architecture/stage-01-verification.md) · [design-system](docs/design-system/stage-02-verification.md) · [registry](docs/component-registry/stage-03-verification.md) |
