# Colour & Status System

## Semantic colours

Exact V8 OKLCH values in `styles/themes.css`. Light primary `oklch(0.54 0.19 260)`; dark primary near-white.

## Status tones

| Tone       | Intended usage                                     |
| ---------- | -------------------------------------------------- |
| danger     | Draft, unpaid, inactive, over budget, failure      |
| info       | Submitted, open, issued, pending, in progress      |
| purple     | Confirmed                                          |
| success    | Completed, paid, active, converted, matched        |
| successAlt | Alternate success fill (preserved)                 |
| warning    | Low stock, unmatched, unallocated, generic warning |
| partial    | Partial / partially paid — Workflow orange (D2)    |
| indigo     | Queued, purchase queue, under allocated            |
| muted      | Cancelled / fallback                               |

Implementation: CSS variables in `tokens.css` → class strings in `src/lib/status-styles.ts`.

## Add-row action

`--action-add-*` preserves V8 `#E0F2FE` / `#0369A1` / hover and dark sky equivalents.
