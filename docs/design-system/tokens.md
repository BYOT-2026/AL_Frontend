# Design Token Architecture

## Inventory

### Colour (semantic — themes.css)

background, foreground, card, card-foreground, popover, popover-foreground, primary, primary-foreground, secondary, secondary-foreground, muted, muted-foreground, accent, accent-foreground, destructive, border, input, ring, chart-1…5, sidebar*

### Status (tokens.css)

danger, info, purple, success, successAlt, warning, muted, indigo, **partial**

### Action

`--action-add-bg|fg|bg-hover` (+ dark variants)

### Portal surfaces (tokens.css → `.surface-portal`)

| Token                   | Value                | V8 source                                       |
| ----------------------- | -------------------- | ----------------------------------------------- |
| `--surface-portal`      | `#ffffff`            | Select/Combobox/Popover/DropdownMenu `bg-white` |
| `--surface-portal-dark` | `#09090b` (zinc-950) | matching `dark:bg-zinc-950`                     |

Distinct from theme `--popover` (dark `oklch(0.205)` ≠ zinc-950).

### Queue qty presentation

| Token                     | Value     | V8 source             |
| ------------------------- | --------- | --------------------- |
| `--qty-pending-fg`        | `#b45309` | `text-amber-700`      |
| `--qty-pending-fg-dark`   | `#fbbf24` | `dark:text-amber-400` |
| `--qty-allocated-fg`      | `#1d4ed8` | `text-blue-700`       |
| `--qty-allocated-fg-dark` | `#60a5fa` | `dark:text-blue-400`  |

### Typography

`--font-dm-sans`, `--font-jetbrains-mono` → `--font-sans`, `--font-mono`

### Radius

`--radius` 0.625rem + sm/md/lg/xl/2xl/3xl/4xl derived in `@theme`

### Border widths

`--border-width-hairline`, `--border-width-default` (1px)

### Shadows

`--shadow-frost-card`, `--shadow-frost-search`, `--shadow-frost-inset-dark`, wordmark shadows

### Opacity

`--opacity-disabled`, `--opacity-muted-icon`, overlay opacities

### Z-index

base, header, sidebar, sticky, overlay, dropdown, modal, toast

### Motion

`--duration-fast|normal|slow`, `--easing-standard|emphasized`, `.animate-bell-ring`

### Spacing / sizing

Not reinvented as a custom scale — documented from V8 usage in Storybook Foundations and `component-dimensions.md`.
