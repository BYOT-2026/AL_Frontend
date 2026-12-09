# Architectural Decisions (Stage 01)

| ID    | Decision                                  | Rationale                                          |
| ----- | ----------------------------------------- | -------------------------------------------------- |
| AD-01 | Next.js App Router                        | Matches approved stack and future feature routing  |
| AD-02 | shadcn `base-nova` + Base UI              | Preserve V8 component foundation; no Radix swap    |
| AD-03 | pnpm with pinned `packageManager`         | Approved D11; single lockfile                      |
| AD-04 | No Playwright                             | Explicitly removed from foundation                 |
| AD-05 | Storybook as living DS                    | Single catalogue; production components only       |
| AD-06 | Layout components deferred to Stage 03    | Stage 01 documents conventions only                |
| AD-07 | No empty speculative folders              | Create directories with first real file            |
| AD-08 | V8 OKLCH values in `globals.css`          | Avoid unapproved visual drift until Stage 02 split |
| AD-09 | Dark default, `enableSystem={false}`      | Match V8 theme behaviour                           |
| AD-10 | Feature-based route segments (documented) | Explicit future module organization                |
| AD-11 | TanStack Query for server state           | Cache/refetch without inventing a global store     |
| AD-12 | Native Fetch API client                   | Adequate for typed JSON/FormData; Axios deferred   |
| AD-13 | RHF + Zod for forms                       | Aligns with registry FormField; no duplicate forms |
| AD-14 | No Zustand until justified                | Prefer Context for simple shared client state      |
| AD-15 | Auth deferred to IAM                      | Custom JWT contract not finalized; hooks only      |
