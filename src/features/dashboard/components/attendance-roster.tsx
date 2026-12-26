import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TeamMemberAvatar, TeamTable } from "./team-table";
import { StatusBadge } from "@/components/ui/status-badge";

import type { FirstDailyLogin } from "../model/first-daily-login.types";
import {
  formatFirstDailyLoginPlace,
  formatFirstDailyLoginStatus,
  formatFirstDailyLoginTime,
} from "../model/format-first-daily-login";
import { AttendanceLoginHistory } from "./attendance-login-history";

function MemberRow({ member }: { member: FirstDailyLogin }) {
  const { presence, login, name, userId } = member;
  const signedIn = presence.kind === "signed_in";
  return (
    <TableRow>
      <TableCell className="text-left font-medium">
        <div className="inline-flex items-center gap-2 align-middle">
          <TeamMemberAvatar name={name} profileUrl={member.profileUrl} />
          <div className="max-w-64">
            <AttendanceLoginHistory name={name} userId={userId} />
          </div>
        </div>
      </TableCell>
      <TableCell>{login}</TableCell>
      <TableCell>
        <StatusBadge
          compact
          status={formatFirstDailyLoginStatus(presence)}
          tone={signedIn ? "success" : "muted"}
        />
      </TableCell>
      <TableCell className="tabular-nums">
        {signedIn ? (
          <time dateTime={presence.firstLoginAt}>
            {formatFirstDailyLoginTime(presence.firstLoginAt)}
          </time>
        ) : (
          "—"
        )}
      </TableCell>
      <TableCell className="max-w-96 min-w-40 text-left wrap-anywhere whitespace-normal">
        {formatFirstDailyLoginPlace(presence)}
      </TableCell>
    </TableRow>
  );
}

export function AttendanceRoster({
  items,
}: {
  items: readonly FirstDailyLogin[];
}) {
  return (
    <TeamTable
      label="Attendance roster"
      className="max-h-96 scroll-pt-10 [clip-path:border-box]"
    >
      <TableHeader className="sticky top-0 z-10 backdrop-blur-md">
        <TableRow>
          <TableHead className="text-left">Team member</TableHead>
          <TableHead>Username</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>First sign-in</TableHead>
          <TableHead className="text-left">Location</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((member) => (
          <MemberRow key={member.userId} member={member} />
        ))}
      </TableBody>
    </TeamTable>
  );
}
