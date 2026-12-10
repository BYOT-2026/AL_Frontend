# Progressive Web App (PWA)

Arkah Lighting ships as an installable PWA for **phone** (~390px, e.g. iPhone 16), **tablet**, and **laptop/desktop** (1440px+).

## Install and shell

| Piece | Location |
| ----- | -------- |
| Web app manifest | `src/app/manifest.ts` |
| Service worker source | `src/app/sw.ts` |
| SW route (Turbopack) | `src/app/serwist/[path]/route.ts` |
| Registration | `PwaProvider` in `src/providers/pwa-provider.tsx` |
| Offline document | `src/app/~offline/page.tsx` |
| Icons | `public/brand/icon.svg` |
| Shared copy / colors | `src/lib/pwa/constants.ts` |

**Add to Home Screen (iOS):** Safari → Share → Add to Home Screen. Uses `appleWebApp` + `viewport-fit=cover` for notch/home-indicator safe areas.

**Install (Chrome/Android):** install prompt when manifest + service worker are active (production build).

## Layout breakpoints

- **Mobile (`max-md`):** full-width content, bottom tab bar (modules + configuration + account), compact “Arkah” wordmark, visible header page title, login prioritizes sign-in (hero hidden). Lists use horizontal scroll inside glass tables — not card layouts.
- **Tablet/desktop (`md+`):** left icon rail (`w-16`), flyout inset `md:ml-14 lg:ml-24`, full “Arkah Lighting” wordmark.
- **Tables:** `min-width` on table + `overflow-x` on `.surface-table-glass`.

## Development

Serwist integrates via `@serwist/turbopack` and `withSerwist` in `next.config.ts`. Verify installability with `pnpm build && pnpm start` (service worker is served at `/serwist/sw.js`).

## Offline scope

The service worker precaches the app shell and uses runtime caching for navigations. ERP data still requires the API; offline shows `/~offline` when a document request cannot be satisfied.