"use client";

import { Users } from "lucide-react";
import { AttendanceLoginHistory } from "@/features/dashboard/components/attendance-login-history";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DatePicker } from "@/components/ui/date-picker";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { LoadingState } from "@/components/ui/loading-state";
import { StatusBadge } from "@/components/ui/status-badge";
import type { FirstDailyLogin } from "@/features/dashboard/model/first-daily-login.types";
import {
  formatFirstDailyLoginPlace,
  formatFirstDailyLoginStatus,
  formatFirstDailyLoginTime,
  isoDateFromLocalDate,
  localDateFromIsoDate,
} from "@/features/dashboard/model/format-first-daily-login";
import { cn } from "@/lib/utils";

export type FirstDailyLoginsCardProps = {
  className?: string;
  date?: string;
  items?: FirstDailyLogin[];
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  onDateChange?: (date: string) => void;
};

export function FirstDailyLoginsCard({
  className,
  date,
  items = [],
  isLoading = false,
  isError = false,
  errorMessage,
  onRetry,
  onDateChange,
}: FirstDailyLoginsCardProps) {
  const selectedDate = date ? localDateFromIsoDate(date) : undefined;

  return (
    <Card className={cn("min-h-0 shadow-sm", className)}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-semibold">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-(--status-success-bg) text-(--status-success-fg) dark:bg-(--status-success-bg-dark) dark:text-(--status-success-fg-dark)">
            <Users aria-hidden="true" className="size-4" />
          </span>
          Attendance
        </CardTitle>
        <CardAction>
          <DatePicker
            date={selectedDate}
            onChange={(next) => {
              if (next) onDateChange?.(isoDateFromLocalDate(next));
            }}
            aria-label="Attendance date"
            calendarLabel="Choose attendance date"
            className="w-40 bg-white text-slate-950 hover:bg-white/90 hover:text-slate-950 aria-expanded:bg-white aria-expanded:text-slate-950 dark:bg-white dark:text-slate-950 dark:hover:bg-white/90 dark:[&_svg]:text-slate-600"
          />
        </CardAction>
      </CardHeader>
      <CardContent>
        {isError ? (
          <ErrorState
            title="Could not load first logins"
            description={errorMessage}
          >
            <Button type="button" size="sm" variant="outline" onClick={onRetry}>
              Retry
            </Button>
          </ErrorState>
        ) : isLoading ? (
          <LoadingState label="Loading first logins…" />
        ) : items.length === 0 ? (
          <EmptyState
            title="No users to show"
            description="Active users and their first sign-in of the day appear here."
          />
        ) : (
          <ul className="flex flex-col gap-3">
            {items.map((row) => (
              <li
                key={row.userId}
                className="border-border/60 flex flex-col gap-1 border-b pb-3 last:border-b-0 last:pb-0"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <AttendanceLoginHistory
                      userId={row.userId}
                      name={row.name}
                    />
                    <p className="text-muted-foreground truncate text-xs">
                      {row.login}
                    </p>
                  </div>
                  <StatusBadge
                    status={formatFirstDailyLoginStatus(row.presence)}
                    tone={
                      row.presence.kind === "signed_in" ? "success" : "muted"
                    }
                    compact
                  />
                </div>
                {row.presence.kind === "signed_in" ? (
                  <p className="text-muted-foreground text-sm">
                    {formatFirstDailyLoginTime(row.presence.firstLoginAt)}
                    {" · "}
                    {formatFirstDailyLoginPlace(row.presence)}
                  </p>
                ) : (
                  <p className="text-muted-foreground text-sm">
                    No sign-in recorded on this day
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
