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
  disabled?: boolean;
  error?: string;
};

const ALL_MODULES = "all";

/**
 * Module chips, frosted search, and grouped permission cards (API keys).
 */
export function RolePermissionsPicker({
  permissions,
  value,
  onChange,
  disabled = false,
  error,
}: RolePermissionsPickerProps) {
  const [searchQuery, setSearchQuery] = React.useState("");
  const [activeModule, setActiveModule] = React.useState<string>(ALL_MODULES);

  const groups = React.useMemo(
    () => groupPermissionsByModule(permissions),
    [permissions]
  );

  const visibleGroups = React.useMemo(
    () =>
      filterPermissionModuleGroups(groups, {
        search: searchQuery,
        moduleId: activeModule,
      }),
    [groups, searchQuery, activeModule]
  );

  React.useEffect(() => {
    if (activeModule === ALL_MODULES) return;
    if (!groups.some((group) => group.moduleId === activeModule)) {
      setActiveModule(ALL_MODULES);
    }
  }, [activeModule, groups]);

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
        role="group"
        aria-label="Permission modules"
        className="scrollbar-hidden flex shrink-0 flex-wrap gap-2 overflow-x-hidden"
      >
        <ModuleChip
          label="All"
          active={activeModule === ALL_MODULES}
          disabled={disabled}
          onClick={() => setActiveModule(ALL_MODULES)}
        />
        {groups.map((group) => {
          const moduleKeys = group.items.map((item) => item.key);
          const state = moduleSelectionState(value, moduleKeys);
          return (
            <ModuleChip
              key={group.moduleId}
              label={group.label}
              active={activeModule === group.moduleId}
              disabled={disabled}
              hint={
                state === "all" ? "All" : state === "some" ? "Partial" : undefined
              }
              onClick={() =>
                setActiveModule((current) =>
                  current === group.moduleId ? ALL_MODULES : group.moduleId
                )
              }
            />
          );
        })}
      </div>

      <div
        className="border-border/60 scrollbar-hidden flex min-h-48 flex-1 flex-col gap-4 overflow-x-hidden overflow-y-auto overscroll-contain rounded-md border p-3"
      >
        {visibleGroups.length === 0 ? (
          <p className="text-muted-foreground text-sm">
            No permissions match your search.
          </p>
        ) : (
          visibleGroups.map((group) => {
            const moduleKeys = group.items.map((item) => item.key);
            const selection = moduleSelectionState(value, moduleKeys);
            return (
              <section key={group.moduleId} className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <Checkbox
                    id={`module-all-${group.moduleId}`}
                    checked={selection === "all"}
                    disabled={disabled}
                    aria-label={`Select all ${group.label} permissions`}
                    onCheckedChange={(next) => {
                      onChange(
                        toggleModulePermissionKeys(
                          value,
                          moduleKeys,
                          next === true
                        )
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
                                togglePermissionKeys(
                                  value,
                                  item.key,
                                  next === true
                                )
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
              </section>
            );
          })
        )}
      </div>
    </div>
  );
}

function ModuleChip({
  label,
  active,
  disabled,
  hint,
  onClick,
}: {
  label: string;
  active: boolean;
  disabled?: boolean;
  hint?: string;
  onClick: () => void;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      disabled={disabled}
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "border-border/60 h-8 gap-1.5 rounded-md border px-2.5",
        active
          ? "border-ring bg-background/70 text-foreground ring-ring ring-1 ring-inset"
          : "text-muted-foreground hover:text-foreground"
      )}
    >
      {label}
      {hint ? (
        <span className="text-muted-foreground text-[0.65rem] uppercase tracking-wide">
          {hint}
        </span>
      ) : null}
    </Button>
  );
}