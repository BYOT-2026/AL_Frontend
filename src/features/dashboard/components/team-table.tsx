import type { ReactNode } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Table } from "@/components/ui/table";
import { cn } from "@/lib/utils";

export function teamMemberInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

export function TeamMemberAvatar({
  name,
  profileUrl,
}: {
  name: string;
  profileUrl?: string | null;
}) {
  return (
    <Avatar className="size-7" aria-hidden="true">
      {profileUrl ? (
        <AvatarImage
          src={profileUrl}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
        />
      ) : null}
      <AvatarFallback className="bg-(--status-purple-bg) text-xs font-semibold text-(--status-purple-fg) dark:bg-(--status-purple-bg-dark) dark:text-(--status-purple-fg-dark)">
        {teamMemberInitials(name)}
      </AvatarFallback>
    </Avatar>
  );
}

type TeamTableProps = {
  label: string;
  children: ReactNode;
  className?: string;
};

export function TeamTable({ label, children, className }: TeamTableProps) {
  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className={cn(
        "focus-visible:ring-ring overflow-auto rounded-xl focus-visible:ring-2 focus-visible:ring-inset [&>div]:overflow-visible",
        className
      )}
    >
      <Table
        aria-label={label}
        className="bg-foreground/5 [&_thead]:bg-foreground/5"
      >
        {children}
      </Table>
    </div>
  );
}
