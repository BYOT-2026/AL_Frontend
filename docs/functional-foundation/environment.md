# Environment Configuration

## Variables

Defined in `.env.example`:

| Name                       | Scope  | Purpose                                 |
| -------------------------- | ------ | --------------------------------------- |
| `NEXT_PUBLIC_APP_NAME`     | Public | App display name                        |
| `NEXT_PUBLIC_APP_ENV`      | Public | `development` \| `test` \| `production` |
| `NEXT_PUBLIC_API_BASE_URL` | Public | API base URL for the Fetch client       |

Server-only secrets are **not** introduced. JWT signing keys must never appear in the frontend.

## Validation

`src/config/env.ts`:

- `parsePublicEnv(source)` — pure parser for tests/Storybook
- `getPublicEnv()` — cached runtime reader of `process.env`
- Production requires a non-localhost `NEXT_PUBLIC_API_BASE_URL`
- Development/test may omit the URL and fall back to `http://localhost:3001/api` (**never** in production)
- Invalid URLs throw clear configuration errors

## Next.js behaviour

`NEXT_PUBLIC_*` values are inlined into client bundles at **build time**. Changing them requires a rebuild. Do not hardcode deployment URLs in source.

## Storybook & tests

- Storybook demos call `parsePublicEnv` with fixtures — no live backend.
- Vitest covers valid/invalid/missing/production localhost rejection.
- Existing builds remain functional with development defaults.
