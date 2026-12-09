# Security Considerations

- No secrets in `NEXT_PUBLIC_*` or client bundles.
- No JWT signing/verification in the frontend.
- Query cache is memory-only — not written to `localStorage` / `sessionStorage`.
- URL state must never include credentials, tokens, or sensitive PII.
- API logging redacts Authorization and other sensitive headers/fields.
- Auth transport hooks exist but do not store tokens.
- Cookie session CSRF: readable `lt_csrf` echoed as `X-CSRF-Token` via `getCsrfHeaders` (never log the token).
- Production env validation rejects localhost API bases.
- Form demos that include password fields are Storybook-only and never persist values.
