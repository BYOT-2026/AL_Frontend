# TanStack Query Conventions

## Client creation

```ts
import {
  createQueryClient,
  getBrowserQueryClient,
} from "@/lib/query/query-client";

// Browser app (stable singleton across renders)
const client = getBrowserQueryClient();

// Server / tests / Storybook — always fresh
const isolated = createQueryClient();
```

`AppProviders` uses `getBrowserQueryClient()` so the browser client stays stable. RSC / Node request paths must not reuse the browser singleton across unrelated requests — `getBrowserQueryClient()` returns a **new** client when `window` is undefined.

## Defaults

| Option                 | Value                                                                                         | Rationale                                    |
| ---------------------- | --------------------------------------------------------------------------------------------- | -------------------------------------------- |
| `staleTime`            | 30s                                                                                           | Reduce refetch noise for ERP-style screens   |
| `gcTime`               | 5m                                                                                            | Keep recently used data briefly              |
| `refetchOnWindowFocus` | false                                                                                         | Avoid surprise refetches in dense ops UIs    |
| `refetchOnReconnect`   | true                                                                                          | Recover after network drops                  |
| Query `retry`          | up to 2, skipping auth/validation/not_found/conflict/cancelled; respects `ApiError.retryable` | Safe retries only                            |
| Mutation `retry`       | `false`                                                                                       | Non-idempotent mutations must not auto-retry |
| Persistence            | none                                                                                          | Sensitive data stays in memory               |

## Query keys

Use module-first tuples via `createQueryKey`:

```ts
createQueryKey("users", "list", { page: 1, q: "ada" });
createQueryKey("users", "detail", userId);
```

Invalidation:

```ts
queryClient.invalidateQueries({ queryKey: ["users"] });
queryClient.invalidateQueries({ queryKey: ["users", "list"] });
```

Do not invent business keys until the owning module exists.

## Loading / fetching / errors

- `isPending` — no data yet
- `isFetching` — request in flight (including background)
- `isError` + `error` — propagate `ApiError` when possible
- Cancelled requests → `category: "cancelled"`; do not toast as failures

## Session cache cleanup

```ts
import { clearAuthenticatedQueryCache } from "@/lib/query/query-client";

clearAuthenticatedQueryCache(queryClient); // call on logout (IAM)
```

## Example (future module — not implemented)

```ts
export function useDemoList(filters: { page: number }) {
  return useQuery({
    queryKey: createQueryKey("demo", "list", filters),
    queryFn: ({ signal }) =>
      api.get<Demo[]>("/demo", { query: filters, signal }),
  });
}
```
