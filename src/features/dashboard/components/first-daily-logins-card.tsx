"use client";

import { AttendanceRoster } from "./attendance-roster";
import { Users } from "lucide-react";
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
import type { FirstDailyLogin } from "@/features/dashboard/model/first-daily-login.types";
import {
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
      <CardHeader className="flex flex-wrap items-center justify-between gap-2">
        <CardTitle className="flex items-center gap-2 font-semibold">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-(--status-success-bg) text-(--status-success-fg) dark:bg-(--status-success-bg-dark) dark:text-(--status-success-fg-dark)">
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
            placeholder="Attendance date"
            aria-label={
              selectedDate
                ? `Attendance date, ${selectedDate.toLocaleDateString(undefined, { dateStyle: "medium" })}`
                : undefined
            }
            calendarLabel="Choose attendance date"
            className="bg-background/35 w-40"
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
          <AttendanceRoster items={items} />
        )}
      </CardContent>
    </Card>
  );
}
