"use client";

import * as React from "react";

import { SearchableSelect } from "@/components/ui/searchable-select";
import type { RoleOption } from "@/features/users/types/role-option";

/** Role picker — Composites/SearchableSelect with optional + New Role footer action. */
export function UserRoleSelect({
  id,
  value,
  onValueChange,
  roles,
  onNewRole,
  allowDeselect = false,
  "aria-invalid": ariaInvalid,
}: {
  id?: string;
  value: string;
  onValueChange: (value: string) => void;
  roles: RoleOption[];
  onNewRole?: () => void;
  /** Edit flows: clear role before choosing another. Create still requires a role on save. */
  allowDeselect?: boolean;
  "aria-invalid"?: boolean;
}) {
  const options = React.useMemo(
    () => roles.map((role) => ({ value: role.code, label: role.name })),
    [roles]
  );

  return (
    <SearchableSelect
      id={id}
      className="w-full"
      value={value}
      onValueChange={onValueChange}
      options={options}
      placeholder="Select a role"
      searchPlaceholder="Search roles…"
      emptyText="No matching roles."
      noOptionsText="No roles yet."
      aria-invalid={ariaInvalid}
      allowDeselect={allowDeselect}
      footerAction={
        onNewRole
          ? {
              label: "+ New Role",
              onSelect: onNewRole,
            }
          : undefined
      }
    />
  );
}