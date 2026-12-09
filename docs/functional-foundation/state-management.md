# State Management Architecture

## Categories

| Category             | Tool                                              | Owns                                                                |
| -------------------- | ------------------------------------------------- | ------------------------------------------------------------------- |
| Local UI state       | `useState` / `useReducer` / composition / Context | Dialogs, tabs, dropdowns, temporary selections, password visibility |
| Server state         | TanStack Query                                    | Remote resources, cache, mutations, refetch                         |
| Global client state  | React Context first; Zustand only when justified  | Low-frequency shared UI/session chrome (not API duplicates)         |
| URL state            | Next.js search params + `src/lib/url` helpers     | Search, filters, sort, pagination, shareable views                  |
| Authentication state | **Deferred to IAM**                               | Identity, session, refresh, logout, effective permissions           |

## State ownership decision matrix

| Question                                                         | Prefer                               |
| ---------------------------------------------------------------- | ------------------------------------ |
| Is it ephemeral UI for one component/tree?                       | Local React state                    |
| Is it shared across a small subtree without server I/O?          | React Context                        |
| Is it complex shared client state with many subscribers/actions? | Consider Zustand (not installed yet) |
| Does it come from the backend and need cache/refetch?            | TanStack Query                       |
| Is it form field values + client validation?                     | React Hook Form (+ Zod)              |
| Must it be shareable / bookmarkable / back-forward friendly?     | URL state                            |
| Is it auth identity / tokens / permissions?                      | IAM module (not this phase)          |

## Single sources of truth

- **Do not** mirror TanStack Query results into Zustand/Context “for convenience”.
- **Do not** put credentials, JWTs, or sensitive PII in URL params.
- **Do not** create a universal application store.
- Query cache lives in memory only — no browser storage persistence.

## Authentication state (documented, not implemented)

Future IAM owns:

- Authenticated user identity
- Session initialization and expiry
- Refresh coordination
- Logout
- Effective permissions

Foundation provides:

- Query cache clear helper (`clearAuthenticatedQueryCache`)
- API client auth hooks (`getHeaders`, `credentials`, `onUnauthorized`, `getCsrfHeaders`)

No `AuthProvider`, token storage, route guards, or refresh logic in this phase.

## URL state conventions

- Serialize with `serializeListUrlState` / parse with `parseListUrlState`.
- Omit default values from the URL.
- Invalid numeric params fall back to defaults.
- Reset returns the default list state (clearing shareable filters).
- Browser back/forward works because state is derived from the URL.
- Use URL state for list UX; keep modal open state local unless deep-linking is required.
