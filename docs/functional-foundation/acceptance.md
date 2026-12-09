# Functional Foundation — Formal Acceptance

**Status:** Completed and accepted  
**Baseline tag:** `functional-foundation-v1.0.0`  
**Preserves:** Visual & Structural Foundation (`frontend-foundation-v1.0.0`), 54 approved registry components

## Approved scopes

| Scope                         | Status                 |
| ----------------------------- | ---------------------- |
| State Management Architecture | Completed and accepted |
| API Integration Architecture  | Completed and accepted |
| Form Management Architecture  | Completed and accepted |
| Error Handling Architecture   | Completed and accepted |
| Environment Configuration     | Completed and accepted |
| Shared Provider Architecture  | Completed and accepted |

Dependency decisions, documentation, Storybook Infrastructure demonstrations, and verification results are accepted.

## Documentation

- [Functional Foundation index](./README.md)
- [Verification report](./verification.md)
- [Known limitations](./known-limitations.md)
- [Outstanding IAM decisions](./iam-outstanding-decisions.md)
- [Architecture overview](../architecture/overview.md)
- Visual foundation acceptance: [foundation-acceptance.md](../foundation-acceptance.md)

## Accepted limitations

- Backend error response contract is not finalized.
- JWT transport is not finalized.
- Authentication session management is deferred to IAM.
- Refresh coordination is deferred to IAM. CSRF (`lt_csrf` → `X-CSRF-Token`) is implemented.
- Authentication and authorization guards are not implemented.
- Infrastructure demonstrations use generic mocked data.
- Existing visual parity and accessibility certification limitations remain as documented for `frontend-foundation-v1.0.0`.

## Out of scope (unchanged)

AuthProvider, authentication routes, login screens, Users, Profile, Roles, Permissions, and all business modules.
