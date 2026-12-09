# Provider Architecture

## Production tree

```text
<html>
  <body>
    ThemeProvider          # next-themes (existing)
      AppProviders         # QueryClientProvider (new)
        {children}
```

- Root layout stays a Server Component.
- Only provider modules are client components.
- Sonner `Toaster` remains opt-in where needed (unchanged composite).
- No AuthProvider / PermissionProvider yet.

## Storybook

- Theme toolbar remains class-based (avoids next-themes script issues).
- Infrastructure server-state stories wrap `QueryProvider` for an isolated client.
- Form / error / env demos do not require Query.

## Tests

Create a fresh `createQueryClient()` / `QueryProvider` per test when exercising React Query.
