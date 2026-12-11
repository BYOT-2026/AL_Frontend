"use client";

import * as React from "react";

import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { useAuth } from "@/features/auth/providers/auth-provider";
import {
  APP_PAGE_REGISTRY,
  formatAppPagePath,
} from "@/lib/navigation/app-page-registry";
import { filterAppPagesForUser } from "@/lib/navigation/filter-app-pages";
import {
  readRecentPageHrefs,
  rememberRecentPageHref,
  resolveRecentPages,
  searchAppPages,
} from "@/lib/navigation/app-page-search";
export type AppSearchCommandProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onNavigate: (href: string) => void;
};

function PageSearchRow({ path }: { path: string }) {
  return <span className="min-w-0 flex-1 truncate">{path}</span>;
}

export function AppSearchCommand({
  open,
  onOpenChange,
  onNavigate,
}: AppSearchCommandProps) {
  const { hasPermission } = useAuth();
  const [query, setQuery] = React.useState("");
  const [recentHrefs, setRecentHrefs] = React.useState<string[]>([]);

  React.useEffect(() => {
    if (!open) {
      setQuery("");
      return;
    }
    setRecentHrefs(readRecentPageHrefs());
  }, [open]);

  const visiblePages = React.useMemo(
    () => filterAppPagesForUser(APP_PAGE_REGISTRY, hasPermission),
    [hasPermission]
  );

  const trimmedQuery = query.trim();
  const isSearching = trimmedQuery.length > 0;

  const searchResults = React.useMemo(
    () => searchAppPages(visiblePages, trimmedQuery),
    [visiblePages, trimmedQuery]
  );

  const browsePages = React.useMemo(
    () =>
      [...visiblePages].sort((a, b) =>
        formatAppPagePath(a).localeCompare(formatAppPagePath(b))
      ),
    [visiblePages]
  );

  const recentPages = React.useMemo(
    () => resolveRecentPages(visiblePages, recentHrefs),
    [visiblePages, recentHrefs]
  );

  const navigateToPage = React.useCallback(
    (href: string) => {
      rememberRecentPageHref(href);
      setRecentHrefs(readRecentPageHrefs());
      onNavigate(href);
      onOpenChange(false);
    },
    [onNavigate, onOpenChange]
  );

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Search pages"
      description="Filter and jump to a page in the app."
    >
      <Command shouldFilter={false}>
        <CommandInput
          placeholder="Search by page, module, or path…"
          value={query}
          onValueChange={setQuery}
        />
        <CommandList>
          <CommandEmpty>No matching pages.</CommandEmpty>

          {isSearching ? (
            <CommandGroup heading="Results">
              {searchResults.map(({ page }) => (
                <CommandItem
                  key={page.id}
                  value={page.id}
                  onSelect={() => navigateToPage(page.href)}
                  className="items-start py-2"
                >
                  <PageSearchRow path={formatAppPagePath(page)} />
                </CommandItem>
              ))}
            </CommandGroup>
          ) : (
            <>
              {recentPages.length > 0 ? (
                <CommandGroup heading="Recent">
                  {recentPages.map((page) => (
                    <CommandItem
                      key={`recent-${page.id}`}
                      value={`recent-${page.id}`}
                      onSelect={() => navigateToPage(page.href)}
                      className="items-start py-2"
                    >
                      <PageSearchRow path={formatAppPagePath(page)} />
                    </CommandItem>
                  ))}
                </CommandGroup>
              ) : null}
              <CommandGroup heading="Pages">
                {browsePages.map((page) => (
                  <CommandItem
                    key={page.id}
                    value={page.id}
                    onSelect={() => navigateToPage(page.href)}
                  >
                    <PageSearchRow path={formatAppPagePath(page)} />
                  </CommandItem>
                ))}
              </CommandGroup>
            </>
          )}
        </CommandList>
      </Command>
    </CommandDialog>
  );
}