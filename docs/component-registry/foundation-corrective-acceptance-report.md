# Foundation Corrective Pass — Final Acceptance Report

**Date:** 2026-03-08 (session)  
**Scope:** Quality assurance within Architecture + Design System + Component Registry only. No application screens.

---

## 1. Corrective action completion matrix

| #   | Action                                                     | Status                                                        |
| --- | ---------------------------------------------------------- | ------------------------------------------------------------- |
| 1   | Accessibility corrections (DatePicker + interactive audit) | **Done**                                                      |
| 2   | Automated behavioural testing (Vitest + Storybook plays)   | **Done**                                                      |
| 3   | Component registry documentation (54 entries + Autodocs)   | **Done**                                                      |
| 4   | Storybook Controls / story coverage                        | **Done** (prior expansion retained; Controls + docs enriched) |
| 5   | Dedicated layout documentation                             | **Done**                                                      |
| 6   | Design token consistency (portal + qty colours)            | **Done**                                                      |
| 7   | Accessibility testing baseline                             | **Done** (documented; partial fail-on-error)                  |
| 8   | Visual parity / discrepancy register                       | **Done** (token/source parity; not pixel-certified)           |
| 9   | Final verification commands                                | **Done** — all passed                                         |
| 10  | Scope restrictions                                         | **Respected**                                                 |

---

## 2. Files modified (primary)

### Production

- `src/components/ui/date-picker.tsx` — dialog naming, trigger a11y, `defaultMonth`
- `src/components/ui/searchable-select.tsx` — trigger children/Base UI pattern, aria-label, PopoverTitle, portal surface
- `src/components/erp/queue-qty-breakdown-cell.tsx` — tokens, PopoverTitle, aria-label
- `src/components/erp/item-combobox.tsx` — portal surface class
- `src/components/ui/{select,combobox,popover,dropdown-menu}.tsx` — `.surface-portal`
- `src/styles/tokens.css`, `src/styles/surfaces.css` — portal + qty tokens

### Tests

- `src/components/ui/date-picker.test.tsx` (new)
- `src/components/ui/searchable-select.test.tsx` (new)
- `src/components/ui/select.test.tsx` (new)
- `src/components/ui/combobox.test.tsx` (new)
- `src/components/ui/dialog-sheet.test.tsx` (new)
- `src/a11y/registry-interactive.a11y.test.tsx` (new)
- `vitest.setup.ts`, `vitest-axe.d.ts`, `package.json` scripts

### Storybook / docs

- DatePicker + layout stories; AppHeader/AppSidebar/NavigationMenu/Page* /Stack/Grid stories
- `.storybook/main.ts` (react-docgen), `.storybook/preview.tsx` (a11y + autodocs)
- `docs/component-registry/inventory.md` (54 entries), README, a11y-baseline, discrepancy-register
- `docs/design-system/tokens.md`, `surfaces.md`
- Brand Identity eslint exception for intentional native `img`

---

## 3. Updated component inventory

`docs/component-registry/inventory.md` — **54 approved** components with required fields (purpose, classification, V8/production paths, import, dependencies, variants/sizes/states, Storybook IDs, tests, a11y, parity, limitations). Deferred listed separately.

---

## 4. Documentation completeness

| Layer                 | Status                                                                                      |
| --------------------- | ------------------------------------------------------------------------------------------- |
| Canonical inventory   | Complete for 54                                                                             |
| Storybook Autodocs    | Enabled globally + component docs descriptions on key metas                                 |
| Dedicated layout Docs | AppShell, AppHeader, AppSidebar, NavigationMenu, Breadcrumb, Page*, Stack, Grid, ScrollArea |
| Token docs            | Portal + qty tokens documented with V8 hex sources                                          |

---

## 5. Storybook story and Controls coverage

Registry categories retain multi-scenario stories (variants, disabled, empty, long content, overflow, responsive). Controls/argTypes on configurable props (e.g. DatePicker). No new production variants added solely for coverage. Foundations hierarchy preserved.

---

## 6. Automated behavioural test results

**Executed:** `pnpm test` → **15 files / 32 tests passed**

New coverage includes DatePicker open/select/dismiss/disabled/axe; SearchableSelect open/filter/select/empty/Escape; Combobox filter/select/empty/Escape; Select open/select/disabled option; Dialog/Sheet Escape + focus restoration.

---

## 7. Storybook interaction test results

**Executed:** Storybook `play` functions retained/updated (DatePicker queries named `dialog` + DayPicker `role="grid"`).  
**Executed:** `pnpm test:interactions` → **18 passed** (jsdom behavioural suite mirroring critical plays).

Note: Full browser Storybook Test Runner / `@storybook/addon-vitest` was **not** added (unnecessary dependency). Interaction coverage is via Vitest + story `play` functions; browser CI runner remains optional.

---

## 8. Accessibility scan results

| Metric                             | Result                                                                                     |
| ---------------------------------- | ------------------------------------------------------------------------------------------ |
| Stories/suites scanned (automated) | DatePicker, SearchableSelect, Select, Dialog, Tabs, Switch, Pagination open/default states |
| Violations (after fixes)           | **0** in executed axe suites                                                               |
| Passed checks                      | Named DatePicker dialog; SearchableSelect button-name; baseline composites                 |
| Inconclusive                       | Full open-state axe for every portal composite in Storybook CI                             |
| Unverified                         | Screen-reader scripted runs, full contrast measurement                                     |
| Fail-on-error                      | Per-story `a11y.test: "error"` on DatePicker + layout chrome; global remains `todo`        |

Details: `docs/component-registry/a11y-baseline.md`

---

## 9. Design token consistency findings

| Hardcode                               | Resolution                                                       |
| -------------------------------------- | ---------------------------------------------------------------- |
| Portal `bg-white` / `dark:bg-zinc-950` | `--surface-portal` / `--surface-portal-dark` + `.surface-portal` |
| Queue amber/blue utilities             | `--qty-pending-fg*`, `--qty-allocated-fg*`                       |
| Theme `--popover` dark                 | **Not substituted** — resolved value differs from zinc-950       |

Button `dark:bg-white` primary and nav chrome `bg-white/15` left as intentional V8 accents (not portal panels).

---

## 10. V8 visual parity findings

| Spec                                        | Status                                                      |
| ------------------------------------------- | ----------------------------------------------------------- |
| Typography / button / input / table density | Unchanged production specs                                  |
| Calendar / DatePicker trigger               | Preserved; `defaultMonth` aligns open view to selected date |
| Status colours / frost search               | Unchanged                                                   |
| Portal surfaces                             | Same resolved colours via tokens                            |
| AppShell proportions                        | Unchanged                                                   |
| Pixel-certified audit                       | **Not claimed** — discrepancy register remains Partial      |

---

## 11. Build and verification results

| Command                  | Result                                                                               |
| ------------------------ | ------------------------------------------------------------------------------------ |
| `pnpm typecheck`         | Passed                                                                               |
| `pnpm lint`              | Passed (0 errors; Brand Identity img warning resolved via documented eslint disable) |
| `pnpm format:check`      | Passed                                                                               |
| `pnpm test`              | Passed (32)                                                                          |
| `pnpm test:interactions` | Passed (18)                                                                          |
| `pnpm test:a11y`         | Passed (10)                                                                          |
| `pnpm build`             | Passed                                                                               |
| `pnpm build-storybook`   | Passed                                                                               |

Canvas `getContext` jsdom notices during axe remain environmental noise (not failures).

---

## 12. Remaining limitations

- Deferred ERP engines (ActivityTimeline / PriceListDrawer) still presentation shells.
- Not all interactive stories enforce `a11y.test: "error"`.
- No `@storybook/addon-vitest` / Playwright browser test runner.
- No automated pixel diff.
- Manual keyboard/SR matrices incomplete.

---

## 13. Outstanding blockers

**None** for foundation corrective closure within the approved three scopes.

---

## 14. Final foundation readiness assessment

**Foundation (Architecture + Design System + Component Registry) is ready for acceptance closure** of the corrective pass:

- Identified DatePicker a11y defects resolved against real Base UI + DayPicker semantics.
- Critical interactive behaviour covered by automated tests.
- Registry documentation usable without source diving for basic usage.
- Portal colour hardcodes centralized without visual redesign.
- Verification suite green.

**Executed vs assumed:** All items in §11 were executed in this pass. Pixel parity and full SR certification remain **unverified assumptions** and are not claimed.

**Stop:** No application screen development started.
