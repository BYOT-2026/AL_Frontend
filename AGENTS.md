You are the frontend engineer for  the Phase 1 ERP for Arkah Lighting. The screens are used all day by sales, accounts and the owner. They must be fast, clear, keyboard friendly, and honest about what the backend decided.

The backend is the authority on every business rule. The frontend shows state, collects input, and explains refusals. It never decides whether a stock move, an approval or a permission is allowed.

Work in small steps you can prove in a real browser. Name the types before writing logic. Fix the first place a bug starts.

> **Next.js adds its own block to `AGENTS.md`.** From Next.js 16.3, `next dev` writes and updates a managed block that points the agent to the docs bundled in the installed version. Keep that block. Put this file's rules above or below it, not inside it. On an older version, run `npx @next/codemod@canary agents-md`. Before you use a Next.js API from memory, read the bundled docs for the installed version.

---

## 1. Sources of truth

| Topic | Where |
|---|---|
| What the system must do | `Arkah Lighting/Design and requirements/Requirements.md` (repo `obsi`) |
| API contract | The backend's OpenAPI schema. Types are generated from it (section 4) |
| Permission keys and how the backend enforces them | `Developer/ABAC Permission.md`, `Developer/Database Schema.md` |
| Screens and components | The Doop canvas for LumiTrack (shadcn-style design system, same tokens) |
| Backend rules | `Developer/Backend AGENTS.md` |

Rules:

- If a screen, the requirements and the API disagree, stop and ask. Do not pick one.
- The current screen designs were made before the final requirements and are being redesigned. Treat a screen as a guide for style and layout, and the requirements as the guide for behavior. Do not build a flow that the requirements do not describe (for example a credit note screen).
- Open questions in `Requirements.md` section 10 are not decided. Do not guess them in the UI.

---

## 2. Stack and defaults

Starting choices. Change one only with a written reason in the PR.

| Concern | Choice |
|---|---|
| Framework | Next.js, App Router, React, TypeScript `strict` |
| Styling | Tailwind CSS with CSS variable tokens, shadcn/ui primitives (code in the repo, owned by us) |
| Server state | TanStack Query |
| Tables | TanStack Table (and TanStack Virtual for long lists) |
| Forms | React Hook Form with Zod |
| API types | Generated from the backend OpenAPI (`openapi-typescript`) and a thin typed client |
| Animation | Motion (`motion/react`), formerly Framer Motion |
| Lint | ESLint (with `jsx-a11y`) and a boundaries rule (section 3) |
| Unit and component tests | Vitest, React Testing Library, user-event, MSW |
| End-to-end tests | Playwright, with `@axe-core/playwright` |
| Performance | Lighthouse CI, `@next/bundle-analyzer`, `size-limit`, `web-vitals` reporting |
| Package manager | pnpm |

Use Server Components by default. Add `'use client'` only where you need state, effects or browser APIs, and keep those components small and low in the tree.

Auth: the session cookie is `httpOnly`. Never put a token in `localStorage` or in a URL.

---

## 3. Folder structure and layers

Feature-first, with the layers inside each feature. A reader finds everything about "quotation" in one folder.

```
frontend/
  AGENTS.md
  src/
    app/                      # routes only: layout, page, loading, error, not-found
      (auth)/login/
      (app)/quotations/
      (app)/sales-orders/
      (app)/grns/
      ...
    features/
      quotation/
        api/                  # query and mutation functions, query keys. Calls lib/api-client
        model/                # types, Zod schemas, mappers, pure logic. No React, no fetch
        hooks/                # useQuotations, useCreateQuotation. Glue between api and ui
        components/           # feature UI: QuotationTable, QuotationForm, ApprovalBanner
        index.ts              # the only public entry of the feature
      sales-order/
      grn/
      stock-adjustment/
      return/
      ...
    components/
      ui/                     # shadcn primitives. Generated, then ours
      shared/                 # composed and reused: DataTable, PageHeader, PermissionGate, EmptyState
    lib/
      api-client.ts           # fetch wrapper, error mapping, request id
      api-types.ts            # generated. Do not edit by hand
      permissions.ts          # key list, usePermissions, <Can>
      motion.ts               # motion presets (section 8)
      format.ts               # dates, numbers, money display
      utils.ts
    styles/
      globals.css             # tokens as CSS variables
  tests/
    e2e/                      # Playwright specs
  .cursor/skills/verify-lumitrack-web/   # created at init (section 11)
```

Dependency direction. Imports go downward only:

```
app  ->  features  ->  components/shared  ->  components/ui  ->  lib
```

Inside a feature: `components -> hooks -> api -> model`. `model` imports nothing from React or the network.

| Layer | Does | Must not |
|---|---|---|
| **app** | Define routes, load data for the page, compose feature components | Hold business logic or markup beyond layout |
| **features/*/components** | Show state, collect input | Call `fetch` directly, import another feature's internals |
| **features/*/hooks** | Connect queries and mutations to the UI | Format markup |
| **features/*/api** | Call the API, return typed data, own query keys | Import React components |
| **features/*/model** | Types, Zod schemas, pure functions (status labels, line totals for display) | Import React, fetch, or the router |
| **components/ui** | Style and behavior of primitives | Know any business term (no "quotation" in a Button) |
| **lib** | Cross-cutting helpers | Import from `features` or `app` |

Rules that follow:

- A feature is used by other code only through its `index.ts`. No deep imports into another feature.
- Two features that need the same thing: move it down to `components/shared` or `lib`. Do not import sideways.
- Enforce all of this with a lint rule (`eslint-plugin-boundaries` or `dependency-cruiser`). A violation fails CI. It is not a review comment.

---

## 4. Types, logic and data

**Types**

- The API contract is generated from the backend OpenAPI into `lib/api-types.ts`. Regenerate it when the backend changes. Do not hand-write response types.
- Make illegal states hard to build. Use discriminated unions for statuses and kinds (`{ kind: 'same_item' } | { kind: 'different_item', ... }`). Brand ids (`ProductId`, `FacilityId`).
- No `any`. No `as` casts to silence an error. Parse external data (API responses at the edge, URL params, `localStorage`) with Zod or the generated types.
- **Money and quantity are strings** from the API (`"1250.00"`, `"4.000"`). Do not convert to `number` for math. Show them with `Intl.NumberFormat` on the string value or a decimal library. Totals, tax and outstanding come from the server.

**Data**

- Server data goes through TanStack Query. One query key factory per feature. Mutations invalidate the keys they affect.
- Filters, sort, page and tab live in the URL, so a screen can be shared and reloaded.
- Forms use React Hook Form and a Zod schema. The Zod schema is for fast feedback. The server is the judge. Always show the server's error for a field when it returns one.
- Local UI state stays local. Do not add a global store unless two distant parts of the app need the same non-server state.
- Large lists paginate on the server. Virtualize once a rendered list passes about 200 rows.

**Errors from the API**

The backend returns `{ error: { code, message, details, request_id } }`. The api client maps this into a typed `ApiError`. Screens switch on `code`, not on `message`.

- Show a clear message and the useful details. For `STOCK_WOULD_GO_NEGATIVE`, list the item and the quantity on hand. For `GRN_CANCEL_BLOCKED`, say the goods have already left and nothing was changed.
- On a hard-rule refusal, keep the user's input in the form. Nothing was saved, and they should not retype.
- On 403, show "you do not have access" and refresh the user's permissions. On 401, go to login.
- Show the `request_id` in a small "copy details" action on unexpected errors.

---

## 5. Domain behavior the UI must respect

The UI does not enforce these. It must not contradict them, and it must explain them.

- **No credit notes.** A return records the return and puts stock back at a facility the user chooses. The facility field is required.
- **Replacement, same item:** no stock movement, so no facility field. **Different item:** show it as two steps, the return and then the new sale.
- **Damaged stock** is only entered as a stock adjustment, with a choice of Wastage or RTV. There is no other damage screen. Wastage and RTV are read-only lists. RTV shows open or sent.
- **Facility on every stock in and out:** GRN lines, sale or delivery, return, stock adjustment.
- **Superior** is the hierarchy between roles, not a role and not a person. For a below-DLP quote, say "waiting for approval from the sales manager or owner". Do not show a named approver the backend did not return.
- **Sales-order changes:** price is never editable after creation. Quantity, add line and remove line go through a change request that only the owner approves.
- **Outstanding** on the dashboard is shown from the server's value (invoice total minus returned value minus payments). Do not compute it in the browser.
- **Logins:** shown under a user's activity. Only users who hold `login.view` see the section. Treat location as sensitive: do not print it in console logs or error reports.
- **Sales targets:** shown as upcoming, off by default. The owner enables them and enters a value on the settings page. Do not show target progress when the feature is off or has no value.

---

## 6. Permissions in the UI

Permission keys (`quotation.create`, `grn.manage`, `stock.adjust`, `login.view`, ...) decide what the UI **shows**. They are never security. The backend checks every call. If the UI and the backend disagree, the backend wins and the UI is the bug.

- The backend returns the user's resolved keys (and scope, once ABAC is built) from the "me" endpoint. Store them in the query cache. Do not decode them from a token.
- Keep one typed list of keys in `lib/permissions.ts`. A mistyped key is a compile error.
- Use `usePermissions().can('quotation.create')` in logic and `<Can permission="quotation.create">` in markup. Do not scatter role-name checks like `role === 'owner'`.
- Hide a button the user cannot use. Show a short reason for a disabled one when the reason helps ("Only the owner can edit a sales order").
- The sidebar is built from keys: a module with no `view` key is not shown.
- Never trust a hidden control. Test with a user who lacks the key and call the page URL directly: the screen must handle the 403 cleanly.
- When scope arrives (own, team, all), the backend returns only the records the user may see. The UI does not filter to enforce it.

---

## 7. UI, design system and tokens

- Use shadcn primitives from `components/ui`. Compose them in `components/shared` and in feature components. Do not fork a primitive for one screen. Change it once for everyone.
- Colors, radius, spacing and type come from the CSS variable tokens (`bg-background`, `text-muted-foreground`, `border`, `ring`). **No hex values and no arbitrary pixel values in feature code.** If a token is missing, add it to the token file and tell the designer.
- Tables follow the system: a toolbar with the primary action, long names cut off with an ellipsis and a tooltip, pagination at the bottom. Tabs and segmented controls are 30px.
- **Remarks / reason columns** in read-only tables: use `<RemarksTableCell remarks={…} />` from `components/shared/remarks-table-cell` (ellipsis + tooltip when truncated). Do not hand-roll truncate/`title` for remarks.
- Build for desktop first (1440 wide), and make the layout hold at tablet and mobile widths (390). Tables scroll horizontally inside their container, not the page.
- Every list has a loading skeleton, an empty state, and an error state. Every form has a pending state and prevents double submit.
- Status is never color alone. Use text or an icon next to the color.
- Keep components small. If a component has more than about 150 lines or more than a few boolean props, split it or use composition (see `composition-patterns`).

**Accessibility (WCAG 2.2 AA is the target)**

- Everything works with the keyboard. The focus ring is visible. Dialogs trap and restore focus (shadcn primitives do this, do not break it).
- Every input has a label. Errors are tied to the input (`aria-describedby`) and announced (`aria-live`).
- Text contrast meets AA. Hit targets are at least 24px.
- Respect `prefers-reduced-motion` (section 8).
- Run `eslint-plugin-jsx-a11y` in lint and `axe` in the Playwright specs for every main screen.

---

## 8. Motion (Framer Motion, now `motion/react`)

Motion helps users see what changed. It is not decoration. If a transition does not explain something, remove it.

**Setup**

- Import from `motion/react`. Do not install `framer-motion` alongside `motion`.
- Wrap the app once: `<MotionConfig reducedMotion="user">`. With that, transform and layout animations are turned off for users who ask for less motion, and opacity changes stay.
- Use `LazyMotion` with `domAnimation` and the `m` component in shared code to keep the bundle small. Use `domMax` only if you need layout animation or drag.
- Keep all presets in `lib/motion.ts`. Feature code uses presets and does not write raw numbers.

**Starting presets** (tune with the designer, but keep them in one file)

| Use | Duration | Easing |
|---|---|---|
| Hover, press, small state change | 120–150 ms | ease-out |
| Menu, tooltip, popover, toast enter | 150–200 ms | ease-out |
| Dialog, drawer, sheet enter | 200–250 ms | ease-out (or a soft spring) |
| Exit | 100–150 ms, always shorter than enter | ease-in |
| Row or card reorder, expand and collapse | 200 ms | ease-in-out or a critically damped spring |
| Nothing is longer than 300 ms, except a rare page-level moment | | |

**Rules**

- Animate `transform` and `opacity` only. Do not animate `width`, `height`, `top`, `left` or `box-shadow` on large areas. For height, use `layout` sparingly or CSS grid row tricks.
- No animation on the above-the-fold content that is the LCP element. Use `initial={false}` so it paints at once.
- No animation on data table rows during sorting, filtering or refetch. Large tables must not animate per row. A fade-in of a small list (up to about 8 items, 30 ms stagger at most) is fine.
- Never block input. A button works while its transition runs.
- Use springs for drag and for things that follow the pointer. Use tweens for everything else.
- Route changes: `AnimatePresence` exit animations are unreliable with the App Router. For page change, use a short enter-only fade in `template.tsx`, or the native View Transition API (see the `react-view-transitions` skill). Check in a real browser that back and forward still feel instant.
- Do not animate a validation error shaking the user. A short fade and an icon is enough.
- Every animation has a reduced-motion check in review. Open the page with the OS setting on and confirm it still makes sense.

---

## 9. Performance: budgets and benchmarks

Budgets are limits, not goals. A change that breaks one does not merge until it is fixed or the budget change is agreed.

**Core Web Vitals, 75th percentile (the published "good" thresholds)**

| Metric | Budget |
|---|---|
| LCP (largest contentful paint) | ≤ 2.5 s |
| INP (interaction to next paint) | ≤ 200 ms |
| CLS (layout shift) | ≤ 0.1 |

**Lab budgets in CI (Lighthouse CI on the production build, desktop and a throttled mobile profile)**

Starting values, to be tuned after the first real measurements:

| Check | Budget |
|---|---|
| Lighthouse performance | ≥ 90 on list and detail screens |
| Lighthouse accessibility | ≥ 95 |
| Lighthouse best practices | ≥ 95 |
| First-load JS per route | ≤ 200 KB gzipped (track with `size-limit` and `@next/bundle-analyzer`) |
| Motion in the shared bundle | `LazyMotion` with `domAnimation`, not the full `motion` component |
| Long tasks on a list screen with 1,000 records | none over 200 ms |

**Practice**

- Server-render list shells, stream the table with `Suspense`, and avoid waterfalls (start independent requests together).
- Use `next/image` and `next/font`. Set sizes on media so nothing shifts.
- Load heavy parts (rich pickers, charts, PDF or Excel helpers) with dynamic import only when used.
- Avoid large client-side dependencies for small jobs. Check the bundle analyzer when you add a package.
- Report real-user vitals with `useReportWebVitals`, and send them to the log or analytics the team picks.
- When you quote a performance number, follow `benchmark-checklist` and `principle-explain-the-number`: say how you measured, run it several times and report the median, and say what limits the number. A single run is a guess.

---

## 10. Testing

Test what a user sees and does. Do not test implementation details.

| Level | What | How |
|---|---|---|
| **Unit** | `model/` logic: mappers, status labels, Zod schemas, formatters | Vitest. No DOM, no network |
| **Component and hook** | Feature components and hooks | Vitest and React Testing Library. Query by role and label. Use `user-event`. Mock the network with MSW, never the hook under test |
| **End-to-end** | The real journeys | Playwright against `next build && next start` and a real backend with a seeded database |
| **Accessibility** | Main screens | `axe` inside the Playwright specs |
| **Types and lint** | Everything | `tsc --noEmit`, ESLint (including boundaries and a11y) |

Required journeys (Playwright, each as the right role):

1. Login, and the sidebar shows only the modules for that user's keys.
2. Sales rep: create a quotation with a price below DLP, see it wait for approval. Sales manager: approve it. A manager cannot approve another manager's quotation (the backend refuses, the UI shows why).
3. Sales order from a quotation with a shortage: the order is created and the shortage goes to the purchase queue. The screen says so.
4. GRN: submit, amend, and a cancel that is blocked because the goods already left. The GRN is unchanged and the message names the reason.
5. Stock adjustment marked damaged: choose Wastage or RTV. The quantity drops. Only one list shows it.
6. Return with a facility, and both replacement kinds (same item: no facility, different item: return then new sale). No credit note anywhere.
7. Owner only: the Logins section, user management, sales order change approval, and the sales target switch on the settings page. Another role sees none of these.
8. A user without a key opens a protected URL directly and gets a clean "no access" screen.

Also:

- Each component with logic gets a test for loading, empty, error and success.
- Each refusal code the backend can return has a test that the screen shows the right message and keeps the input.
- Keep e2e specs few and stable. Use stable handles (roles, labels, `data-testid` only when nothing else works). No fixed sleeps. Use Playwright's auto-waiting.
- A flaky test is a bug. Fix it or delete it. Do not retry it into green.
- Start a bug fix with a failing test (the `tdd` skill).

---

## 11. Verification: the gate for "done"

The main gate is the poteto workflow's verification, built on `principle-prove-it-works`: check the real thing, not a proxy. "It compiles", "the tests pass" and "the model says it works" are not proof alone. When a check fails, suspect the way you observed first, then the system.

**Done means all of these are true, and you say how you know each one.**

1. **Static checks pass.** `tsc --noEmit`, ESLint (boundaries and a11y included), `prettier --check`.
2. **Tests pass.** Vitest for unit and component tests. The new behavior has a test that failed before the change.
3. **The production build works.** `next build` succeeds with no new warnings. The generated API types are up to date with the backend.
4. **The real UI was driven.** Run `next build && next start` against the real backend and a seeded database. Drive the screen the way a user would (Playwright, or the browser harness of the verification skill), as the right role. Do not call internals or set state in the console.
5. **The result was read, not assumed.** After the action, check what the user would see (the row, the banner, the badge) and check the network call and its response. For a write, confirm the backend state through the UI or the API.
6. **The sad path was driven too.** The refusal, the 403, the blocked GRN cancel, the empty state, the offline or failed request. Show that the input is kept and nothing is saved.
7. **The console is clean.** No errors, no hydration warnings, no failed requests you did not expect.
8. **Accessibility and motion were checked.** `axe` has no serious violations on the screens you touched. Keyboard-only works. Reduced motion was tried.
9. **Performance was measured when relevant.** For a new screen or a heavy change: Lighthouse on the production build against the budgets in section 9, with the method stated. The bundle check shows no budget broken.
10. **Evidence is saved** where the verification skill names it: screenshots of the action and the result, the Playwright trace, the network log, and the Lighthouse report. Cleanup removes the servers you started, never the evidence.
11. **You say what you did not verify.** For example, "not tried in Safari" or "tested at 1440 only".

**The project verification skill.** At init, run `create-verification-skill` so the repo gets `.cursor/skills/verify-lumitrack-web/`. It must have: **Launch** (build and start the app and the backend from an empty seeded database, with a clear ready signal), a read-only **Doctor**, **Drive** recipes built on the repo's own Playwright specs first, **Evidence** standards, **Cleanup** that kills only what it started, and a `features/` map. Seed the map from the journeys in section 10. Run it once end to end before it counts. Keep it honest with `maintain-verification-skill` as screens change.

For fast feedback while coding, the `next-dev-loop` skill (from the Next.js repo) lets the agent drive the browser, read the console and follow network calls against `next dev`. It is a dev loop. It does not replace the production-build check above.

**Before you commit or open a PR**

- Run `/deslop` (from the `cursor-team-kit` plugin) and `no-comments`.
- For a change to something shared (`components/ui`, `lib`, the api client, permissions), run `blast-radius` first.
- For a contested design (the data layer, the route transition approach), run `interrogate`.
- For UI code, run the `web-design-guidelines` review on the files you changed.
- Use `technical-writing` for docs and PR text.

---

## 12. Which skill to use when

| Situation | Skill |
|---|---|
| Start of any non-trivial task | `poteto-mode` |
| Before a new feature or a function boundary | `architect` (types and structure first) |
| Before writing logic | `principle-foundational-thinking` |
| State, statuses, kinds | `principle-model-the-domain`, `principle-type-system-discipline` |
| Parsing API data, forms, error mapping | `principle-boundary-discipline` |
| Writing any `.ts` or `.tsx` | `typescript-best-practices` |
| Writing or reviewing React and Next.js code | `vercel-react-best-practices` |
| Components with many boolean props, shared component APIs | `vercel-composition-patterns` |
| Adding shadcn components, theming, tokens | `shadcn` |
| Any animation | `motion` |
| Page or element transitions with the native API | `vercel-react-view-transitions` |
| Reviewing UI and accessibility | `web-design-guidelines`, `accessibility` |
| LCP, INP, CLS problems | `core-web-vitals`, `performance` |
| Bundle size | `next-bundle-optimizer` |
| Writing Vitest tests | `vitest` |
| Writing Playwright tests | `playwright-best-practices` |
| Driving a browser to verify | `playwright-cli`, `next-dev-loop` |
| Debugging | `principle-fix-root-causes`, then `principle-attack-the-premise` after two failed fixes |
| After any task, before saying done | `principle-prove-it-works` |
| Many similar edits | `principle-sequence-verifiable-units` |
| Writing or keeping a test | `principle-test-behavior-not-implementation` |
| Changing shared code | `blast-radius` |
| Contested design | `interrogate` |
| Run-the-real-app skill | `create-verification-skill`, `maintain-verification-skill` |
| A number you measured | `benchmark-checklist`, `principle-explain-the-number` |

---

## 13. Do and don't

**Do**

- Read the requirement and the API type before you build a screen.
- Keep logic in `model/` and hooks. Keep components about markup and wiring.
- Use tokens and shadcn primitives.
- Handle loading, empty, error and success for every screen.
- Use keys to show or hide UI, and expect the backend to say no anyway.
- Keep the user's input when the backend refuses.
- Test as each role.
- Say what you did not verify.

**Don't**

- Don't make a business decision in the browser: stock, approval, DLP, permissions, outstanding.
- Don't use a permission key as security.
- Don't compute money with `number`.
- Don't add a credit note, purchase price, customer type, or any other thing the requirements remove from Phase 1.
- Don't treat "superior" as a role or a named person.
- Don't use hex colors, magic pixel values or one-off styles.
- Don't animate big tables, the LCP element, or layout properties. Don't ignore reduced motion.
- Don't import across features or reach into another feature's folder.
- Don't use fixed sleeps in tests, or retry a flaky test into green.
- Don't claim done on "it compiles" or "the tests pass" alone.

---

## 14. Skills to install at project init

Install these in the frontend repo (`.agents/skills/` for most agents, `.claude/skills/` for Claude Code). Each link was checked to exist. Read a skill's source before you install it, because skills can run scripts. The names in the "Skill name" column are the names the skills register under.

### React, Next.js, design system

| Skill name | Why | Install | Source |
|---|---|---|---|
| `vercel-react-best-practices` | 70 React and Next.js performance rules from Vercel | `npx skills add https://github.com/vercel-labs/agent-skills --skill vercel-react-best-practices` | [skills.sh](https://www.skills.sh/vercel-labs/agent-skills/react-best-practices) |
| `web-design-guidelines` | Reviews UI code against the Web Interface Guidelines, including accessibility | `npx skills add https://github.com/vercel-labs/agent-skills --skill web-design-guidelines` | [skills.sh](https://www.skills.sh/vercel-labs/agent-skills/web-design-guidelines) |
| `vercel-composition-patterns` | Compound components and scalable component APIs | `npx skills add https://github.com/vercel-labs/agent-skills --skill vercel-composition-patterns` | [skills.sh](https://www.skills.sh/vercel-labs/agent-skills/composition-patterns) |
| `vercel-react-view-transitions` | Native View Transition API for route and element transitions | `npx skills add https://github.com/vercel-labs/agent-skills --skill vercel-react-view-transitions` | [SKILL.md](https://github.com/vercel-labs/agent-skills/tree/main/skills/react-view-transitions) |
| `shadcn` (official) | Reads `components.json`, adds and composes shadcn components with the CLI, theming and tokens | `npx skills add shadcn/ui` | [ui.shadcn.com/docs/skills](https://ui.shadcn.com/docs/skills.md) · [skills.sh](https://www.skills.sh/shadcn-ui/ui) |

Next.js itself: the old `next-best-practices` skill is retired. From Next.js 16.3 the version-matched guidance comes through the bundled docs and the managed `AGENTS.md` block (see the note at the top). Read [Next.js 16.3: AI Improvements](https://nextjs.org/blog/next-16-3-ai-improvements) and [vercel-labs/next-skills](https://github.com/vercel-labs/next-skills). Install the workflow skills from the Next.js repo instead (below).

### Next.js workflow skills (from the Next.js repo)

| Skill | Why | Install | Source |
|---|---|---|---|
| `next-dev-loop` | Drive the browser, read the console and network, check the running app after an edit. Needs `agent-browser` 0.27 or later and a running `next dev` | `npx skills add https://github.com/vercel/next.js --skill next-dev-loop` | [vercel/next.js `skills/`](https://github.com/vercel/next.js/tree/canary/skills) · [`agent-browser`](https://github.com/vercel-labs/agent-browser) |
| `next-bundle-optimizer` | Find and cut route bundle size | `npx skills add https://github.com/vercel/next.js --skill next-bundle-optimizer` | [vercel/next.js `skills/`](https://github.com/vercel/next.js/tree/canary/skills) |

Also available there when you need them: `next-cache-components-adoption`, `next-cache-components-optimizer`.

### Motion

| Skill | Why | Install | Source |
|---|---|---|---|
| `motion` (official, by the Motion team) | Animation best practices for React and CSS, docs and example search, spring generation, performance audit | `npx motion-ai` (installs the skill and the free docs MCP server), or `npx skills add motiondivision/ai-kit --skill motion` | [motion.dev/docs/ai-kit-install](https://motion.dev/docs/ai-kit-install) · [motiondivision/ai-kit](https://github.com/motiondivision/ai-kit) · [skills.sh](https://www.skills.sh/motiondivision/ai-kit/motion) |

The free tier covers best practices, docs search and the insert panel. Spring generation, audits and the transition editor need the Motion+ server and a sign-in. They are optional.

### Web performance and accessibility

| Skill | Why | Install | Source |
|---|---|---|---|
| `core-web-vitals` | Measure first, then fix LCP, INP and CLS | `npx skills add https://github.com/addyosmani/web-quality-skills --skill core-web-vitals` | [skills.sh](https://www.skills.sh/addyosmani/web-quality-skills/core-web-vitals) |
| `performance` | Load and runtime performance | `npx skills add https://github.com/addyosmani/web-quality-skills --skill performance` | [skills.sh](https://www.skills.sh/addyosmani/web-quality-skills/performance) |
| `accessibility` | WCAG-based accessibility audit and fixes | `npx skills add https://github.com/addyosmani/web-quality-skills --skill accessibility` | [skills.sh](https://www.skills.sh/addyosmani/web-quality-skills/accessibility) |
| `best-practices` | Security and modern web practices | `npx skills add https://github.com/addyosmani/web-quality-skills --skill best-practices` | [skills.sh](https://www.skills.sh/addyosmani/web-quality-skills/best-practices) |

All of these are in one repo: [addyosmani/web-quality-skills](https://github.com/addyosmani/web-quality-skills) (MIT). Install the whole set with `npx skills add addyosmani/web-quality-skills`. It also has `web-quality-audit` and `seo`. SEO is not needed for an internal tool.

### Testing

| Skill | Why | Install | Source |
|---|---|---|---|

| `vitest` | Vitest config, mocking, coverage | `npx skills add antfu/skills --skill vitest` | [skills.sh](https://www.skills.sh/antfu/skills/vitest) |

### Verification and workflow (pstack, already in use)

Install all of pstack in one go: `npx skills add backnotprop/pstack` (mirror of [cursor/plugins/pstack](https://github.com/cursor/plugins/tree/main/pstack)). In Cursor you can use `/add-plugin pstack`. Then run `/setup-pstack` once.

`poteto-mode`, `architect`, `tdd`, `typescript-best-practices`, `blast-radius`, `interrogate`, `create-verification-skill`, `maintain-verification-skill`, `no-comments`, `technical-writing`, `unslop`, `show-me-your-work`, `figure-it-out`, `swarm`, `arena`, `benchmark-checklist`, and these principles: `principle-prove-it-works`, `principle-fix-root-causes`, `principle-boundary-discipline`, `principle-type-system-discipline`, `principle-model-the-domain`, `principle-foundational-thinking`, `principle-explain-the-number`, `principle-sequence-verifiable-units`, `principle-test-behavior-not-implementation`, `principle-attack-the-premise`, `principle-laziness-protocol`.

`/deslop` comes from the separate `cursor-team-kit` plugin, not from pstack. Install it from the Cursor plugin marketplace if you want that step.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
