# Layout Conventions

## Stage boundary

Stage 01 defines layout **architecture and conventions**.  
Reusable layout **component implementations** belong to Stage 03.

## V8 visual proportions to preserve

Extracted from the V8 application shell (do not change without approval):

| Element                       | Specification                               |
| ----------------------------- | ------------------------------------------- |
| Header horizontal gutters     | `px-6` → `sm:px-8` (24px / 32px)            |
| Brand + divider + section gap | `gap-6` (24px)                              |
| Wordmark                      | Text “Arkah Lighting”, `text-2xl font-bold` |
| Section / breadcrumb title    | `text-lg font-medium`                       |
| Navigation rail width         | `w-16` (64px)                               |
| Rail item spacing             | `gap-6`                                     |
| Default theme                 | Dark; system theme disabled                 |

## Planned layout primitives (Stage 03)

| Component        | Responsibility                                                         |
| ---------------- | ---------------------------------------------------------------------- |
| `AppShell`       | Composes header, sidebar, content regions                              |
| `AppHeader`      | Wordmark slot, breadcrumb/title slot, actions slot                     |
| `AppSidebar`     | Icon rail; items via props/render                                      |
| `PageContainer`  | Page gutters and max width rules                                       |
| `PageHeader`     | Title, description, actions                                            |
| `SectionHeader`  | In-page section title                                                  |
| `ContentArea`    | Main scrollable region                                                 |
| `ScrollArea`     | Accessible scroll region (also listed under new foundation components) |
| `Stack` / `Grid` | Simple layout helpers                                                  |

## Rules

- Layouts remain generic: no auth, RBAC, or business navigation hard-coding.
- Demonstrate layouts in Storybook with **sample** content only.
- Prefer composition (slots/children) over configuration sprawl.
- Preserve V8 density; do not invent compact/comfortable variants.
