# Known Limitations

Accepted with Functional Foundation closure (`functional-foundation-v1.0.0`):

- Backend error response contract is not finalized.
- JWT transport is not finalized.
- Authentication session management is deferred to IAM.
- Refresh coordination is deferred to IAM. CSRF double-submit (`lt_csrf` / `X-CSRF-Token`) is implemented on `createAppApiClient`.
- Authentication and authorization guards are not implemented.
- Infrastructure demonstrations use generic mocked data.
- Existing visual parity and accessibility certification limitations remain as documented for `frontend-foundation-v1.0.0`.

Additional technical notes:

- Backend error envelope is guessed via adaptable parsers — may need IAM adjustments.
- No Axios / Zustand / MSW.
- Demo form schema is generic — not domain validation for users/roles/profile.
- `createAppApiClient` reads public env; modules should prefer injecting clients in tests.
- Storybook API Integration stories document behaviour offline; Fetch paths are unit-tested.
- Server-only env map is intentionally empty.

See [iam-outstanding-decisions.md](./iam-outstanding-decisions.md).
