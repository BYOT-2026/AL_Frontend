# Branding

## Assets migrated

| Asset           | Path                                           | Usage                                                             |
| --------------- | ---------------------------------------------- | ----------------------------------------------------------------- |
| Logomark (SVG)  | `/brand/icon.svg`                              | App header lockup (`ArkahBrandMark`), PWA icons                     |
| Logo (PNG)      | `/branding/arkah-logo.png`                     | Brand foundations / marketing previews                            |
| Spotlight       | `/backgrounds/light-bg-spotlight.png`          | Light theme page background                                       |
| LightRays       | `src/components/branding/light-rays.jsx`       | Dark ambient WebGL treatment                                      |
| ThemeBackground | `src/components/branding/theme-background.tsx` | Dark: LightRays via `--brand-ray-color`; light spotlight deferred |

## Wordmark

Runtime shell uses **`AppBrandLockup`**: SVG mark (`/brand/icon.svg`) + text “Arkah Lighting” at `text-2xl font-bold` (V8 parity). Full PNG logo remains in Foundations for reference.

## Not migrated

Brand mark / logo variants / metallic light-dark sheets (intentionally omitted), unused `light-bg-*` experimentals, Inter fonts, Next/Vercel placeholder SVGs.
