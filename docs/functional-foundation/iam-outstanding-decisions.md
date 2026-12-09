# Outstanding IAM Integration Decisions

These items are accepted as open and must be resolved with the backend developer before or during IAM implementation. The Functional Foundation provides hooks and conventions only.

| ID     | Decision                           | Notes                                                                          |
| ------ | ---------------------------------- | ------------------------------------------------------------------------------ |
| IAM-01 | JWT transport                      | Bearer header vs cookie (or hybrid); impacts `auth.getHeaders` / `credentials` |
| IAM-02 | Access / refresh token lifecycle   | Where tokens live, rotation, expiry signalling                                 |
| IAM-03 | Refresh coordination               | Single-flight refresh, failure behaviour, queueing in-flight requests          |
| IAM-04 | CSRF policy                        | **Resolved:** double-submit `lt_csrf` cookie + `X-CSRF-Token` header (`src/lib/auth/csrf.ts`). Login exempt. |
| IAM-05 | Backend error response contract    | Canonical envelope for `message`, `code`, `fieldErrors`, `requestId`           |
| IAM-06 | HTTP 401 / 403 handling            | Soft sign-out vs refresh attempt vs redirect; no auto-redirect yet             |
| IAM-07 | Session initialization on app load | Bootstrap endpoint / claims shape / anonymous vs authenticated shell           |
| IAM-08 | Logout and cache isolation         | Confirm `clearAuthenticatedQueryCache` timing and any server revoke            |
| IAM-09 | Permission / role model for the UI | Claims vs dedicated permissions endpoint; effective-permission shape           |
| IAM-10 | API base path and versioning       | Final absolute `NEXT_PUBLIC_API_BASE_URL` and path conventions                 |

Do not implement AuthProvider, route guards, or IAM screens until these contracts are agreed.
