"use client";

import * as React from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import type { PermissionItem } from "@/features/roles/types/permission-api.types";
import { cn } from "@/lib/utils";

export type UserPermissionOverridesProps = {
  catalog: PermissionItem[];
  grants: string[];
  revokes: string[];
  disabled?: boolean;
  onChange: (next: { grants: string[]; revokes: string[] }) => void;
  className?: string;
  /** When set, the revoke column only lists keys from the assigned role. */
  rolePermissionKeys?: readonly string[];
  showGrants?: boolean;
};

function toggleKey(list: string[], key: string, on: boolean): string[] {
  if (on) {
    return list.includes(key) ? list : [...list, key];
  }
  return list.filter((item) => item !== key);
}

/**
 * Grant / revoke overrides relative to the user's role permissions.
 */
export function UserPermissionOverrides({
  catalog,
  grants,
  revokes,
  disabled = false,
  onChange,
  className,
  rolePermissionKeys,
  showGrants = true,
}: UserPermissionOverridesProps) {
  const revokeCatalog = React.useMemo(() => {
    if (!rolePermissionKeys || rolePermissionKeys.length === 0) {
      return catalog;
    }
    const allowed = new Set(rolePermissionKeys);
    return catalog.filter((item) => allowed.has(item.key));
  }, [catalog, rolePermissionKeys]);
  const setGrant = (key: string, checked: boolean) => {
    const nextGrants = toggleKey(grants, key, checked);
    const nextRevokes = checked ? revokes.filter((k) => k !== key) : revokes;
    onChange({ grants: nextGrants, revokes: nextRevokes });
  };

  const setRevoke = (key: string, checked: boolean) => {
    const nextRevokes = toggleKey(revokes, key, checked);
    const nextGrants = checked ? grants.filter((k) => k !== key) : grants;
    onChange({ grants: nextGrants, revokes: nextRevokes });
  };

  if (catalog.length === 0) {
    return (
      <p className={cn("text-muted-foreground text-sm", className)}>
        Permission catalogue is not loaded.
      </p>
    );
  }

  return (
    <div
      className={cn(
        "grid gap-4",
        showGrants ? "sm:grid-cols-2" : "grid-cols-1",
        className
      )}
    >
      {showGrants ? (
        <fieldset className="flex min-h-0 flex-col gap-2" disabled={disabled}>
          <legend className="text-sm font-medium">Grant additional</legend>
          <div className="border-border/60 max-h-48 overflow-y-auto rounded-lg border p-2">
            <ul className="flex flex-col gap-2">
              {catalog.map((item) => (
                <li key={`grant-${item.key}`} className="flex items-start gap-2">
                  <Checkbox
                    id={`grant-${item.key}`}
                    checked={grants.includes(item.key)}
                    onCheckedChange={(checked) =>
                      setGrant(item.key, checked === true)
                    }
                  />
                  <Label
                    htmlFor={`grant-${item.key}`}
                    className="text-sm leading-snug font-normal"
                  >
                    <span className="font-mono text-xs">{item.key}</span>
                    {item.description ? (
                      <span className="text-muted-foreground block text-xs">
                        {item.description}
                      </span>
                    ) : null}
                  </Label>
                </li>
              ))}
            </ul>
          </div>
        </fieldset>
      ) : null}
      <fieldset className="flex min-h-0 flex-col gap-2" disabled={disabled}>
        <legend className="text-sm font-medium">Revoke from role</legend>
        <div className="border-border/60 max-h-48 overflow-y-auto rounded-lg border p-2">
          <ul className="flex flex-col gap-2">
            {revokeCatalog.length === 0 ? (
              <li className="text-muted-foreground text-sm">
                No permissions on this role to revoke.
              </li>
            ) : null}
            {revokeCatalog.map((item) => (
              <li key={`revoke-${item.key}`} className="flex items-start gap-2">
                <Checkbox
                  id={`revoke-${item.key}`}
                  checked={revokes.includes(item.key)}
                  onCheckedChange={(checked) =>
                    setRevoke(item.key, checked === true)
                  }
                />
                <Label
                  htmlFor={`revoke-${item.key}`}
                  className="text-sm leading-snug font-normal"
                >
                  <span className="font-mono text-xs">{item.key}</span>
                  {item.description ? (
                    <span className="text-muted-foreground block text-xs">
                      {item.description}
                    </span>
                  ) : null}
                </Label>
              </li>
            ))}
          </ul>
        </div>
      </fieldset>
    </div>
  );
}