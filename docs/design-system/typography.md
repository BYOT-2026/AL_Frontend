# Typography

## Families

| Role    | Family                               | Variable                | Files                       |
| ------- | ------------------------------------ | ----------------------- | --------------------------- |
| UI sans | DM Sans (variable 100–1000 + italic) | `--font-dm-sans`        | `src/fonts/dm-sans/`        |
| Mono    | JetBrains Mono 400/400i/500/600/700  | `--font-jetbrains-mono` | `src/fonts/jetbrains-mono/` |

Inter is **not** migrated.

## Hierarchy (V8)

| Role                 | Spec                   |
| -------------------- | ---------------------- |
| Wordmark             | `text-2xl font-bold`   |
| Section / breadcrumb | `text-lg font-medium`  |
| Inputs               | `text-base md:text-sm` |
| Tables / dense UI    | `text-sm`              |
| Helpers              | `text-xs` + muted      |
| IDs / codes          | `font-mono`            |
| Quantities           | `tabular-nums`         |

Loading: `next/font/local` in `app/layout.tsx` + `@font-face` in `typography.css` for Storybook parity.
