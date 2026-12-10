"use client";

import { MapPinOffIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type LoginGeolocationNoticeProps = {
  className?: string;
  onRetry?: () => void;
};

export function LoginGeolocationNotice({
  className,
  onRetry,
}: LoginGeolocationNoticeProps) {
  return (
    <div
      role="status"
      className={cn(
        "border-border bg-muted/60 text-foreground flex flex-col gap-3 rounded-lg border p-3 text-sm",
        className
      )}
    >
      <div className="flex gap-2">
        <MapPinOffIcon className="text-muted-foreground mt-0.5 size-4 shrink-0" aria-hidden />
        <div className="flex flex-col gap-1">
          <p className="font-medium">Location is turned off for this site</p>
          <p className="text-muted-foreground">
            Allow location in your browser so sign-in can be recorded with an accurate place.
            Open site settings (lock icon in the address bar), enable Location, then try again.
          </p>
        </div>
      </div>
      {onRetry ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="self-start"
          onClick={onRetry}
        >
          Try again
        </Button>
      ) : null}
    </div>
  );
}