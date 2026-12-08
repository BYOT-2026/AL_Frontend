# Component Registry

Stage 03 deliverable — production reusable components for Arkah Lighting.  
**Foundation status:** Completed and accepted (`frontend-foundation-v1.0.0`).

## Categories (Storybook)

- **Foundations** — Stage 02 design tokens (preserved hierarchy)
- **Primitives** — base controls
- **Composites** — composed interactive patterns
- **Data Display** — tables, status, feedback
- **ERP Components** — presentation extracts (no business engines)
- **Layouts** — shell / page composition (dedicated + composed stories)

## Docs

- **[Inventory](./inventory.md)** — canonical registry for all **54 approved** components (purpose, import, variants, states, Storybook IDs, tests, a11y, parity, limitations). Deferred modules are listed separately.
- [Discrepancy register](./discrepancy-register.md)
- [Accessibility baseline](./a11y-baseline.md)

Storybook uses `@storybook/addon-docs` with global `autodocs` tags — Docs tabs cover purpose, props, and examples without reading source. Foundations hierarchy is unchanged.

## Import convention

```ts
import { Button } from "@/components/ui/button";
import { ItemCombobox } from "@/components/erp/item-combobox";
import { AppShell } from "@/components/layouts/app-shell";
```

## Review

```bash
pnpm storybook
pnpm test:interactions
pnpm test:a11y
```

Open http://localhost:6006 and walk the sidebar categories.
