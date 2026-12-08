# V8 Visual Parity Audit (Stage 02)

| Area                   | V8 source                    | Production                          | Status                       |
| ---------------------- | ---------------------------- | ----------------------------------- | ---------------------------- |
| Semantic OKLCH         | globals.css                  | styles/themes.css                   | Matched                      |
| Radius 0.625rem        | globals.css                  | tokens.css                          | Matched                      |
| DM Sans / JetBrains    | layout.tsx fonts             | fonts/ + typography.css             | Matched (vars renamed D3)    |
| Status hex             | status-styles.ts             | tokens.css + status-styles.ts       | Matched                      |
| Partial orange         | workflow-kanban local        | `--status-partial-*`                | Matched (centralized)        |
| Add-row colours        | status-styles.ts             | `--action-add-*`                    | Matched                      |
| ListSearch frost       | list-search-input.tsx        | `.surface-search`                   | Matched (canonical)          |
| Legacy `.glass-search` | globals.css (different blur) | Alias → surface-search              | Intentional D1 consolidation |
| Spotlight bg           | /light-bg-spotlight.png      | /backgrounds/light-bg-spotlight.png | Path moved; asset same       |
| LightRays              | components/LightRays.*       | components/branding/light-rays.*    | Matched treatment            |
| Text wordmark          | dashboard layout             | Foundations + docs                  | Spec documented              |
| Dark default           | ThemeProvider                | ThemeProvider                       | Matched                      |

Browser visual verification: see stage-02-verification.md.
