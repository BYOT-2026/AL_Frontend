"use client";

import * as React from "react";
import {
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Video,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const interactionTypes = [
  { id: "Call", label: "Call", icon: Phone },
  { id: "Chat", label: "Chat", icon: MessageCircle },
  { id: "Meet", label: "Meet", icon: Video },
  { id: "Visit", label: "Visit", icon: MapPin },
  { id: "Mail", label: "Mail", icon: Mail },
] as const;

export type ActivityInteractionType = (typeof interactionTypes)[number]["id"];

export type ActivityItem = {
  id: string;
  author: string;
  action: string;
  dateLabel: string;
  timeLabel: string;
  note?: string;
  interactionType?: ActivityInteractionType;
  outcome?: "Success" | "Failure";
};

/**
 * Presentation ActivityTimeline shell — props/callback driven.
 * Full V8 CRM-store + follow-up engine behaviour is deferred.
 */
export function ActivityTimeline({
  items,
  onAddNote,
  className,
}: {
  items: ActivityItem[];
  onAddNote?: (note: string) => void;
  className?: string;
}) {
  const [draft, setDraft] = React.useState("");

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <div className="flex flex-col gap-3">
        {items.length === 0 ? (
          <p className="text-muted-foreground text-sm">No activity yet.</p>
        ) : (
          items.map((item) => {
            const Icon =
              interactionTypes.find((t) => t.id === item.interactionType)
                ?.icon ?? Clock;
            return (
              <div
                key={item.id}
                className="border-border/60 flex gap-3 border-b pb-3 last:border-0"
              >
                <Avatar className="size-8">
                  <AvatarFallback className="text-[10px]">
                    {item.author.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-medium">{item.author}</span>
                    <Badge variant="secondary" className="text-[10px]">
                      <Icon className="size-3" />
                      {item.action}
                    </Badge>
                    {item.outcome ? (
                      <Badge
                        variant="secondary"
                        className={
                          item.outcome === "Success"
                            ? "text-[var(--status-success-fg)]"
                            : "text-[var(--status-danger-fg)]"
                        }
                      >
                        <CheckCircle2 className="size-3" />
                        {item.outcome}
                      </Badge>
                    ) : null}
                  </div>
                  {item.note ? (
                    <p className="text-muted-foreground mt-1 text-sm">
                      {item.note}
                    </p>
                  ) : null}
                  <p className="text-muted-foreground mt-1 font-mono text-[11px]">
                    {item.dateLabel} · {item.timeLabel}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>
      {onAddNote ? (
        <div className="flex flex-col gap-2">
          <Textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Add a note…"
            rows={3}
          />
          <Button
            type="button"
            size="sm"
            className="self-end"
            disabled={!draft.trim()}
            onClick={() => {
              onAddNote(draft.trim());
              setDraft("");
            }}
          >
            Add note
          </Button>
        </div>
      ) : null}
    </div>
  );
}
