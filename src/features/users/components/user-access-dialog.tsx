"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ErrorState } from "@/components/ui/error-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LoadingState } from "@/components/ui/loading-state";
import type { PermissionItem } from "@/features/roles/types/permission-api.types";
import { updateUserPermissions } from "@/features/users/api/user-permissions";
import { UserPermissionOverrides } from "@/features/users/components/user-permission-overrides";
import { useUserPermissions } from "@/features/users/hooks/use-user-permissions";
import type { UserListItem } from "@/features/users/types/user-list-item";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { createQueryKey } from "@/lib/query/query-keys";

type Overrides = { grants: string[]; revokes: string[] };

function PermissionKeys({
  label,
  keys,
}: {
  label: string;
  keys?: readonly string[];
}) {
  return (
    <div className="min-w-0">
      <h3 className="text-sm font-medium">{label}</h3>
      {keys?.length ? (
        <ul className="mt-1 flex max-h-28 flex-wrap gap-1 overflow-auto">
          {keys.map((key) => (
            <li
              key={key}
              className="bg-muted rounded px-1.5 py-0.5 text-xs wrap-anywhere"
            >
              {key}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground text-xs">
          {keys ? "None" : "Unavailable"}
        </p>
      )}
    </div>
  );
}

export function UserAccessDialog({
  user,
  catalogue,
  roles,
  onSaved,
}: {
  user: UserListItem;
  catalogue: readonly PermissionItem[];
  roles: readonly { code: string; permissions: string[] }[];
  onSaved: () => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Overrides | null>(null);
  const [extraKey, setExtraKey] = useState("");
  const [addedKeys, setAddedKeys] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const query = useUserPermissions(user.id, open);
  const client = useQueryClient();
  const access = query.data;
  const roleKeys = roles.find(
    (role) => role.code === access?.role
  )?.permissions;
  const choices = new Map(
    catalogue.filter((item) => item.isVisible).map((item) => [item.key, item])
  );
  for (const key of [
    ...(roleKeys ?? []),
    ...(access?.grants ?? []),
    ...(access?.revokes ?? []),
    ...(access?.effective ?? []),
    ...addedKeys,
  ]) {
    if (!choices.has(key))
      choices.set(key, { key, description: "", isVisible: true });
  }

  const save = async () => {
    if (!draft || busy) return;
    setBusy(true);
    setError("");
    setSaved(false);
    try {
      const updated = await updateUserPermissions(user.id, draft);
      client.setQueryData(
        createQueryKey("users", "permissions", { userId: user.id }),
        updated
      );
      setDraft(null);
      setSaved(true);
    } catch (failure) {
      setError(userFacingApiMessage(failure));
      setBusy(false);
      return;
    }
    try {
      await onSaved();
    } catch {
      setError("Permissions were saved. Sign in again to refresh your access.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (busy) return;
        setOpen(next);
        if (!next) {
          setDraft(null);
          setError("");
          setSaved(false);
          setExtraKey("");
          setAddedKeys([]);
        }
      }}
    >
      <DialogTrigger render={<Button type="button" variant="outline" />}>
        Permissions
      </DialogTrigger>
      <DialogContent
        nested
        className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl"
      >
        <DialogHeader className="pr-8">
          <DialogTitle>User permissions · {user.username}</DialogTitle>
          <DialogDescription>
            Manage grants and revokes for this user.
          </DialogDescription>
        </DialogHeader>
        {query.isPending ? (
          <LoadingState label="Loading user permissions…" />
        ) : query.isError || !access ? (
          <ErrorState
            title="Could not load user permissions"
            description={userFacingApiMessage(query.error)}
          >
            <Button
              type="button"
              variant="outline"
              onClick={() => void query.refetch()}
            >
              Retry
            </Button>
          </ErrorState>
        ) : (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <PermissionKeys
                label={`Role template · ${access.role}`}
                keys={roleKeys}
              />
              <PermissionKeys
                label="Effective access"
                keys={access.effective}
              />
            </div>
            {catalogue.length === 0 && (
              <div className="space-y-1">
                <Label htmlFor="manual-permission-key">Permission key</Label>
                <div className="flex gap-2">
                  <Input
                    id="manual-permission-key"
                    value={extraKey}
                    onChange={(event) => setExtraKey(event.target.value)}
                    disabled={busy}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    disabled={busy || !extraKey.trim()}
                    onClick={() => {
                      setAddedKeys([
                        ...new Set([...addedKeys, extraKey.trim()]),
                      ]);
                      setExtraKey("");
                    }}
                  >
                    Add key
                  </Button>
                </div>
              </div>
            )}
            <UserPermissionOverrides
              catalog={[...choices.values()]}
              grants={draft?.grants ?? access.grants}
              revokes={draft?.revokes ?? access.revokes}
              disabled={busy}
              onChange={(next) => {
                setDraft(next);
                setSaved(false);
              }}
            />
            {error && (
              <p className="text-destructive text-sm" role="alert">
                {error}
              </p>
            )}
            {saved && (
              <p className="text-sm" role="status">
                Permissions saved.
              </p>
            )}
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={busy}
                onClick={() => {
                  setOpen(false);
                  setDraft(null);
                  setError("");
                  setSaved(false);
                  setExtraKey("");
                  setAddedKeys([]);
                }}
              >
                Close
              </Button>
              <Button
                type="button"
                variant="saveSubmit"
                disabled={busy || !draft}
                onClick={() => void save()}
              >
                {busy ? "Saving…" : "Save permissions"}
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
