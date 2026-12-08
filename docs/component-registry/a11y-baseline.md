# Accessibility Baseline (Corrective Pass)

Automated axe (vitest-axe) + Storybook a11y addon. **Passing automated scans ≠ full accessibility compliance.**

## Commands

```bash
pnpm test:a11y
pnpm test:interactions
pnpm test
```

Storybook: `@storybook/addon-a11y` with default `parameters.a11y.test = "todo"`. Verified stories set `a11y.test = "error"` (e.g. `Composites/DatePicker`, layout chrome stories).

## Sweep summary (executed)

| Area                                                                                          | Stories / suites              | Result                                                                                                       |
| --------------------------------------------------------------------------------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------ |
| DatePicker open                                                                               | vitest + story play           | Passed — named dialog, `role="grid"` MonthGrid                                                               |
| SearchableSelect open                                                                         | vitest-axe                    | Passed after trigger naming fix                                                                              |
| Select open                                                                                   | vitest-axe                    | Passed                                                                                                       |
| Dialog open                                                                                   | vitest-axe                    | Passed                                                                                                       |
| Tabs / Switch / Pagination                                                                    | vitest-axe                    | Passed                                                                                                       |
| Combobox / ItemCombobox / Sheet / DropdownMenu / Tooltip / Accordion / Radio / NavigationMenu | Storybook panel + spot checks | **Inconclusive** for full open-state CI — covered by interaction stories; not all have axe fail-on-error yet |
| Colour contrast (all themes)                                                                  | Not pixel-measured            | **Unverified** beyond token specs                                                                            |

## Corrective actions completed

1. DatePicker: `PopoverTitle` (sr-only), icon `aria-hidden`, trigger name from visible text, `defaultMonth` for selected date.
2. SearchableSelect: Base UI trigger children pattern, `aria-label`, dialog title.
3. QueueQtyBreakdownCell: `PopoverTitle`, qty colour tokens, pending `aria-label`.
4. Portal surfaces tokenized (visual parity preserved).

## Exceptions

| Item                         | Reason                                                                                          |
| ---------------------------- | ----------------------------------------------------------------------------------------------- |
| Global `a11y.test = "error"` | Not enabled — Foundations canvases and some portal edge cases need per-story verification first |
| Brand Identity `<img>`       | Intentional native `img` for Storybook iframe; eslint disable documented                        |
| Pixel contrast audit         | Not executed this pass                                                                          |

## Unverified states

Keyboard-only traversal matrices for every composite, VoiceOver/NVDA scripted runs, and focus-trap edge cases in nested portals remain manual.
