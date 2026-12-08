# Arkah Design System Overview

Single source of truth for visual styling. Tokens and surfaces are production CSS consumed by the Next.js app and Storybook.

## Entry points

| File                        | Role                                            |
| --------------------------- | ----------------------------------------------- |
| `src/app/globals.css`       | Imports + Tailwind `@theme` mappings            |
| `src/styles/tokens.css`     | Radius, motion, z-index, status, action colours |
| `src/styles/themes.css`     | Light/dark semantic OKLCH maps                  |
| `src/styles/typography.css` | Font faces + base type rules                    |
| `src/styles/surfaces.css`   | Frost, glass, tab overrides, autofill           |

## Principles

1. Preserve V8 OKLCH and status hex values.
2. One canonical definition per token.
3. Semantic utilities over hardcoded colours.
4. Storybook Foundations must import production CSS only.
5. No Component Registry work in Stage 02.
