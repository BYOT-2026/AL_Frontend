# Theme System

| Setting            | Value                                                    |
| ------------------ | -------------------------------------------------------- |
| Default            | `dark`                                                   |
| System detection   | `enableSystem={false}`                                   |
| Attribute          | `class` on `<html>`                                      |
| Persistence        | `next-themes` (localStorage)                             |
| Flicker mitigation | `suppressHydrationWarning` + `disableTransitionOnChange` |

Storybook preview wraps stories in the same `ThemeProvider` configuration and exposes Light/Dark toolbar controls.
