"use client";

import * as React from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ListSearchInput } from "@/components/ui/list-search-input";
import type { PermissionItem } from "@/features/roles/types/permission-api.types";
import {
  filterPermissionModuleGroups,
  groupPermissionsByModule,
  moduleSelectionState,
  toggleModulePermissionKeys,
  togglePermissionKeys,
} from "@/features/roles/model/group-permissions-by-module";
import { haystackMatchesListSearch } from "@/lib/search/list-haystack-search";
import { cn } from "@/lib/utils";

/** Left-rail summary: every permission currently checked on the role. */
const ALL_PERMISSIONS_MODULE_ID = "all";

export type RolePermissionsPickerProps = {
  permissions: PermissionItem[];
  value: string[];
  onChange: (keys: string[]) => void;
  /** Disables search and module navigation (e.g. while submitting). */
  disabled?: boolean;
  /** Locks checkboxes only; module list and search stay interactive. */
  permissionsReadOnly?: boolean;
  error?: string;
  /** Sits on the same row as the permission search (e.g. edit-role status). */
  toolbarTrailing?: React.ReactNode;
};

/**
 * Module list (left) + permission keys for the active module (right).
 */
export function RolePermissionsPicker({
  permissions,
  value,
  onChange,
  disabled = false,
  permissionsReadOnly = false,
  error,
  toolbarTrailing,
}: RolePermissionsPickerProps) {
  const checkboxesLocked = disabled || permissionsReadOnly;
  const [searchQuery, setSearchQuery] = React.useState("");
  const deferredSearchQuery = React.useDeferredValue(searchQuery);
  const [activeModuleId, setActiveModuleId] = React.useState<string | null>(
    ALL_PERMISSIONS_MODULE_ID
  );

  const groups = React.useMemo(
    () => groupPermissionsByModule(permissions),
    [permissions]
  );

  const navGroups = React.useMemo(
    () => filterPermissionModuleGroups(groups, { search: deferredSearchQuery }),
    [groups, deferredSearchQuery]
  );

  const allPermissionKeys = React.useMemo(
    () => permissions.map((item) => item.key),
    [permissions]
  );

  const activeGroup = React.useMemo(() => {
    if (activeModuleId === ALL_PERMISSIONS_MODULE_ID) {
      const byKey = new Map(permissions.map((item) => [item.key, item]));
      const items = value
        .map((key) => byKey.get(key))
        .filter((item): item is PermissionItem => Boolean(item))
        .filter((item) => {
          if (!deferredSearchQuery.trim()) return true;
          return haystackMatchesListSearch(
            `${item.key} ${item.description}`,
            deferredSearchQuery
          );
        })
        .sort((a, b) => a.key.localeCompare(b.key));
      return {
        moduleId: ALL_PERMISSIONS_MODULE_ID,
        label: "All",
        items,
      };
    }

    if (navGroups.length === 0) return null;
    if (
      activeModuleId &&
      navGroups.some((group) => group.moduleId === activeModuleId)
    ) {
      return navGroups.find((group) => group.moduleId === activeModuleId) ?? null;
    }
    return navGroups[0] ?? null;
  }, [activeModuleId, deferredSearchQuery, navGroups, permissions, value]);

  React.useEffect(() => {
    if (activeModuleId === ALL_PERMISSIONS_MODULE_ID) return;
    if (!navGroups.length) {
      setActiveModuleId(ALL_PERMISSIONS_MODULE_ID);
      return;
    }
    if (
      activeModuleId &&
      navGroups.some((group) => group.moduleId === activeModuleId)
    ) {
      return;
    }
    setActiveModuleId(navGroups[0]?.moduleId ?? null);
  }, [activeModuleId, navGroups]);

  const allSelectionState = moduleSelectionState(value, allPermissionKeys);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-medium">Permissions</p>
        <Badge variant="secondary" className="font-normal">
          {value.length} selected
        </Badge>
      </div>

      {error ? <p className="text-destructive text-sm">{error}</p> : null}

      {toolbarTrailing ? (
        <div className="grid min-w-0 grid-cols-2 items-center gap-3 max-md:grid-cols-1">
          <ListSearchInput
            className="max-w-none min-w-0 h-8 w-full"
            placeholder="Search permissions…"
            aria-label="Search permissions"
            value={searchQuery}
            disabled={disabled}
            onChange={(event) => setSearchQuery(event.target.value)}
          />
          <div className="h-8 min-w-0">{toolbarTrailing}</div>
        </div>
      ) : (
        <ListSearchInput
          className="max-w-none shrink-0"
          placeholder="Search permissions…"
          aria-label="Search permissions"
          value={searchQuery}
          disabled={disabled}
          onChange={(event) => setSearchQuery(event.target.value)}
        />
      )}

      <div className="border-border/60 grid min-h-56 flex-1 grid-cols-[minmax(9rem,11rem)_1fr] overflow-hidden rounded-md border max-md:flex max-md:min-h-72 max-md:flex-col">
        <nav
          aria-label="Permission modules"
          className="border-border/60 scrollbar-hidden flex min-h-0 flex-col gap-1 overflow-y-auto overscroll-contain border-r p-2 max-md:flex max-md:max-h-36 max-md:shrink-0 max-md:flex-row max-md:gap-1.5 max-md:overflow-x-auto max-md:overscroll-x-contain max-md:border-r-0 max-md:border-b max-md:pb-2 max-md:[-webkit-overflow-scrolling:touch]"
        >
          <ModuleNavItem
            label="All"
            active={activeModuleId === ALL_PERMISSIONS_MODULE_ID}
            disabled={disabled}
            selectionState={allSelectionState}
            countLabel={`${value.length}/${permissions.length}`}
            onClick={() => setActiveModuleId(ALL_PERMISSIONS_MODULE_ID)}
          />
          {navGroups.length === 0 ? (
            <p className="text-muted-foreground p-1 text-xs">
              No modules match your search.
            </p>
          ) : (
            navGroups.map((group) => {
              const moduleKeys = group.items.map((item) => item.key);
              const state = moduleSelectionState(value, moduleKeys);
              const selectedCount = moduleKeys.filter((key) =>
                value.includes(key)
              ).length;
              return (
                <ModuleNavItem
                  key={group.moduleId}
                  label={group.label}
                  active={activeGroup?.moduleId === group.moduleId}
                  disabled={disabled}
                  selectionState={state}
                  countLabel={`${selectedCount}/${moduleKeys.length}`}
                  onClick={() => setActiveModuleId(group.moduleId)}
                />
              );
            })
          )}
        </nav>

        <div className="scrollbar-hidden flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto overscroll-contain p-3 max-md:min-h-48">
          {!activeGroup ? (
            <p className="text-muted-foreground text-sm">
              Select a module to view permissions.
            </p>
          ) : (
            <PermissionsForModule
              group={activeGroup}
              value={value}
              onChange={onChange}
              disabled={checkboxesLocked}
              selectionSummary={
                activeGroup.moduleId === ALL_PERMISSIONS_MODULE_ID
              }
            />
          )}
        </div>
      </div>
    </div>
  );
}

function ModuleNavItem({
  label,
  active,
  disabled,
  selectionState,
  countLabel,
  onClick,
}: {
  label: string;
  active: boolean;
  disabled?: boolean;
  selectionState: "all" | "some" | "none";
  countLabel: string;
  onClick: () => void;
}) {
  const hint =
    selectionState === "all"
      ? "All"
      : selectionState === "some"
        ? "Partial"
        : undefined;

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      disabled={disabled}
      aria-current={active ? "true" : undefined}
      onClick={onClick}
      className={cn(
        "h-auto min-h-8 w-full justify-between gap-2 px-2.5 py-2 text-left whitespace-normal",
        "max-md:min-w-[8.5rem] max-md:shrink-0 max-md:whitespace-nowrap",
        active
          ? "border-ring bg-background/70 text-foreground ring-ring ring-1 ring-inset"
          : "text-muted-foreground hover:text-foreground"
      )}
    >
      <span className="min-w-0 flex-1 text-sm leading-snug">{label}</span>
      <span className="text-muted-foreground shrink-0 text-[0.65rem] tabular-nums">
        {hint ? `${hint} · ` : ""}
        {countLabel}
      </span>
    </Button>
  );
}

function PermissionsForModule({
  group,
  value,
  onChange,
  disabled,
  selectionSummary = false,
}: {
  group: {
    moduleId: string;
    label: string;
    items: PermissionItem[];
  };
  value: string[];
  onChange: (keys: string[]) => void;
  disabled?: boolean;
  /** When true, lists only current selections (no module select-all). */
  selectionSummary?: boolean;
}) {
  const moduleKeys = group.items.map((item) => item.key);
  const selection = moduleSelectionState(value, moduleKeys);

  return (
    <section className="flex flex-col gap-3">
      {selectionSummary ? (
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="text-sm font-medium">Selected permissions</p>
          <span className="text-muted-foreground text-xs tabular-nums">
            {value.length} on this role
          </span>
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <Checkbox
            id={`module-all-${group.moduleId}`}
            checked={selection === "all"}
            disabled={disabled}
            aria-label={`Select all ${group.label} permissions`}
            onCheckedChange={(next) => {
              onChange(
                toggleModulePermissionKeys(value, moduleKeys, next === true)
              );
            }}
          />
          <label
            htmlFor={`module-all-${group.moduleId}`}
            className="text-sm font-medium"
          >
            {group.label}
          </label>
          <span className="text-muted-foreground text-xs">
            {moduleKeys.filter((key) => value.includes(key)).length}/
            {moduleKeys.length}
          </span>
        </div>
      )}

      {group.items.length === 0 ? (
        <p className="text-muted-foreground text-sm">
          {selectionSummary
            ? value.length === 0
              ? "No permissions selected yet. Choose a module on the left to add permissions."
              : "No selected permissions match your search."
            : "No permissions match your search in this module."}
        </p>
      ) : (
        <ul className="grid gap-2 sm:grid-cols-2">
          {group.items.map((item) => {
            const checked = value.includes(item.key);
            const inputId = `perm-${item.key}`;
            return (
              <li key={item.key}>
                <label
                  htmlFor={inputId}
                  className={cn(
                    "border-border/60 hover:bg-muted/40 flex cursor-pointer gap-2 rounded-md border p-2.5 transition-colors",
                    checked &&
                      "border-ring bg-background/55 ring-ring ring-1 ring-inset",
                    disabled && "pointer-events-none opacity-50"
                  )}
                >
                  <Checkbox
                    id={inputId}
                    checked={checked}
                    disabled={disabled}
                    className="mt-0.5 shrink-0"
                    onCheckedChange={(next) => {
                      onChange(
                        togglePermissionKeys(value, item.key, next === true)
                      );
                    }}
                  />
                  <span className="min-w-0 flex-1 font-mono text-xs leading-snug">
                    <span className="block truncate">{item.key}</span>
                    {item.description ? (
                      <span className="text-muted-foreground mt-0.5 block text-[0.65rem] leading-snug font-sans">
                        {item.description}
                      </span>
                    ) : null}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}