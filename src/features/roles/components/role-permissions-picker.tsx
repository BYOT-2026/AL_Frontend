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
import { cn } from "@/lib/utils";

export type RolePermissionsPickerProps = {
  permissions: PermissionItem[];
  value: string[];
  onChange: (keys: string[]) => void;
  /** Disables search and module navigation (e.g. while submitting). */
  disabled?: boolean;
  /** Locks checkboxes only; module list and search stay interactive. */
  permissionsReadOnly?: boolean;
  error?: string;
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
}: RolePermissionsPickerProps) {
  const checkboxesLocked = disabled || permissionsReadOnly;
  const [searchQuery, setSearchQuery] = React.useState("");
  const [activeModuleId, setActiveModuleId] = React.useState<string | null>(
    null
  );

  const groups = React.useMemo(
    () => groupPermissionsByModule(permissions),
    [permissions]
  );

  const navGroups = React.useMemo(
    () => filterPermissionModuleGroups(groups, { search: searchQuery }),
    [groups, searchQuery]
  );

  const activeGroup = React.useMemo(() => {
    if (navGroups.length === 0) return null;
    if (
      activeModuleId &&
      navGroups.some((group) => group.moduleId === activeModuleId)
    ) {
      return navGroups.find((group) => group.moduleId === activeModuleId) ?? null;
    }
    return navGroups[0] ?? null;
  }, [activeModuleId, navGroups]);

  React.useEffect(() => {
    if (!navGroups.length) {
      setActiveModuleId(null);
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

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-medium">Permissions</p>
        <Badge variant="secondary" className="font-normal">
          {value.length} selected
        </Badge>
      </div>

      {error ? <p className="text-destructive text-sm">{error}</p> : null}

      <ListSearchInput
        className="max-w-none shrink-0"
        placeholder="Search permissions…"
        aria-label="Search permissions"
        value={searchQuery}
        disabled={disabled}
        onChange={(event) => setSearchQuery(event.target.value)}
      />

      <div
        className="border-border/60 grid min-h-56 flex-1 grid-cols-[minmax(9rem,11rem)_1fr] overflow-hidden rounded-md border"
      >
        <nav
          aria-label="Permission modules"
          className="border-border/60 scrollbar-hidden flex min-h-0 flex-col gap-1 overflow-y-auto overscroll-contain border-r p-2"
        >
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

        <div className="scrollbar-hidden flex min-h-0 flex-col overflow-y-auto overscroll-contain p-3">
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
}: {
  group: {
    moduleId: string;
    label: string;
    items: PermissionItem[];
  };
  value: string[];
  onChange: (keys: string[]) => void;
  disabled?: boolean;
}) {
  const moduleKeys = group.items.map((item) => item.key);
  const selection = moduleSelectionState(value, moduleKeys);

  return (
    <section className="flex flex-col gap-3">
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

      {group.items.length === 0 ? (
        <p className="text-muted-foreground text-sm">
          No permissions match your search in this module.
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
                  <span className="min-w-0 flex-1 truncate font-mono text-xs leading-snug">
                    {item.key}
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