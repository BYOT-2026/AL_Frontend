"use client";

import { History } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { LoadingState } from "@/components/ui/loading-state";
import { useRecentLogins } from "@/features/dashboard/hooks/use-recent-logins";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";

const loginDateTime = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});

function LoginHistoryList({ userId }: { userId: string }) {
  const query = useRecentLogins(userId);

  if (query.isPending) return <LoadingState label="Loading logins…" />;
  if (query.isError) {
    return (
      <ErrorState
        title="Could not load logins"
        description={userFacingApiMessage(query.error)}
      >
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => void query.refetch()}
        >
          Retry
        </Button>
      </ErrorState>
    );
  }
  if (query.data.length === 0) return <EmptyState title="No logins recorded" />;

  return (
    <ol
      aria-label="Recent logins"
      className="divide-border max-h-[60dvh] divide-y overflow-y-auto"
    >
      {query.data.map((login) => (
        <li key={login.id} className="py-2">
          <time className="font-medium" dateTime={login.logged_in_at}>
            {loginDateTime.format(new Date(login.logged_in_at))}
          </time>
          <p className="text-muted-foreground">
            {login.geo_place?.trim() || "Place unavailable"}
          </p>
        </li>
      ))}
    </ol>
  );
}

export function AttendanceLoginHistory({
  userId,
  name,
}: {
  userId: string;
  name: string;
}) {
  return (
    <Dialog>
      <DialogTrigger
        render={
          <button
            type="button"
            title={name}
            className="focus-visible:ring-ring flex min-h-6 max-w-full cursor-pointer items-center gap-1.5 rounded-sm text-left font-medium hover:underline focus-visible:ring-2 focus-visible:outline-none"
          />
        }
      >
        <span className="min-w-0 wrap-anywhere md:truncate">{name}</span>
        <History
          aria-hidden
          className="text-muted-foreground size-3.5 shrink-0"
        />
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="pr-8">
          <DialogTitle>{name}’s recent logins</DialogTitle>
        </DialogHeader>
        <LoginHistoryList userId={userId} />
      </DialogContent>
    </Dialog>
  );
}
