"use client";

import * as React from "react";

import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { ListSearchInput } from "@/components/ui/list-search-input";
import { useAuth } from "@/features/auth/providers/auth-provider";
import {
  APP_PAGE_REGISTRY,
  formatAppPagePath,
} from "@/lib/navigation/app-page-registry";
import { filterAppPagesForUser } from "@/lib/navigation/filter-app-pages";
import { searchAppPages } from "@/lib/navigation/app-page-search";
import { GLASS_DIALOG_SHELL_CLASS } from "@/lib/status-styles";
import { cn } from "@/lib/utils";

export type AppSearchCommandProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onNavigate: (href: string) => void;
};

function PageSearchRow({ path }: { path: string }) {
  return <span className="min-w-0 flex-1 truncate">{path}</span>;
}

/** List toolbar sizing without flex-1 (cmdk root is flex-col + size-full). */
const APP_SEARCH_INPUT_CLASS = "h-8 w-full max-w-none shrink-0";

/** Top of viewport (AppHeader padding), horizontally centered without translate (blur-safe). */
const APP_SEARCH_DIALOG_PLACEMENT_CLASS =
  "top-[calc(env(safe-area-inset-top)+1rem)] right-0 bottom-auto left-0 mx-auto my-0 translate-x-0 translate-y-0 sm:top-[calc(env(safe-area-inset-top)+1.25rem)]";

export function AppSearchCommand({
  open,
  onOpenChange,
  onNavigate,
}: AppSearchCommandProps) {
  const { hasPermission } = useAuth();
  const [query, setQuery] = React.useState("");

  React.useEffect(() => {
    if (!open) {
      setQuery("");
    }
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

  const navigateToPage = React.useCallback(
    (href: string) => {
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
      className={cn(
        GLASS_DIALOG_SHELL_CLASS,
        APP_SEARCH_DIALOG_PLACEMENT_CLASS,
        "flex max-h-[min(60vh,24rem)] max-w-md flex-col gap-0 overflow-hidden p-0 sm:max-w-md"
      )}
    >
      <Command
        shouldFilter={false}
        className="size-auto max-h-none gap-3 overflow-visible rounded-none bg-transparent p-3"
      >
        <ListSearchInput
          className={APP_SEARCH_INPUT_CLASS}
          placeholder="Search pages…"
          aria-label="Search pages"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          autoFocus={open}
        />
        <CommandList className="max-h-[min(60vh,18rem)]">
          <CommandEmpty>No matching pages.</CommandEmpty>

          {isSearching ? (
            <CommandGroup heading="Results">
              {searchResults.map(({ page }) => (
                <CommandItem
                  key={page.id}
                  value={page.id}
                  onSelect={() => navigateToPage(page.href)}
                  selectionIndicator={false}
                  className="rounded-lg"
                >
                  <PageSearchRow path={formatAppPagePath(page)} />
                </CommandItem>
              ))}
            </CommandGroup>
          ) : (
            <CommandGroup heading="Pages">
              {browsePages.map((page) => (
                <CommandItem
                  key={page.id}
                  value={page.id}
                  onSelect={() => navigateToPage(page.href)}
                  selectionIndicator={false}
                  className="rounded-lg"
                >
                  <PageSearchRow path={formatAppPagePath(page)} />
                </CommandItem>
              ))}
            </CommandGroup>
          )}
        </CommandList>
      </Command>
    </CommandDialog>
  );
}