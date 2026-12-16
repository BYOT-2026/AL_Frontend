import {
  CalendarClock,
  CheckCircle2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ScrollText,
  Video,
  type LucideIcon,
} from "lucide-react";

/**
 * Wire `type` on GET /api/v1/activities (OpenAPI: free-form string).
 * `system_log` rows are created by the server (draft, submit, customer onboarded, …) — not via POST.
 */
export const ACTIVITY_WIRE_TYPE = {
  followUp: "follow_up",
  interaction: "interaction",
  systemLog: "system_log",
  onboarded: "onboarded",
} as const;

export const ACTIVITY_WIRE_STATUS = {
  scheduled: "scheduled",
  success: "success",
  failure: "failure",
} as const;

/** Server-created activity rows (enquiry draft / submit) use this `via` value. */
export const ACTIVITY_WIRE_VIA = {
  system: "system",
} as const;

/** Short `remarks` / `type` tokens from server system logs → timeline copy. */
export const ACTIVITY_SYSTEM_LOG_REMARK_LABELS = {
  onboarded: "Customer onboarded by Sales Executive",
  onboarding: "Customer onboarded by Sales Executive",
} as const;

export const ACTIVITY_VIA_OPTIONS = [
  { id: "Call", label: "Call", icon: Phone },
  { id: "Chat", label: "Chat", icon: MessageCircle },
  { id: "Meet", label: "Meet", icon: Video },
  { id: "Visit", label: "Visit", icon: MapPin },
  { id: "Mail", label: "Mail", icon: Mail },
] as const;

export type ActivityViaId = (typeof ACTIVITY_VIA_OPTIONS)[number]["id"];

export function activityViaIcon(via: string): LucideIcon {
  const match = ACTIVITY_VIA_OPTIONS.find(
    (option) => option.id.toLowerCase() === via.trim().toLowerCase()
  );
  return match?.icon ?? Phone;
}

export function activityViaDisplayLabel(via: string): string {
  const trimmed = via.trim();
  if (!trimmed) return "—";
  const match = ACTIVITY_VIA_OPTIONS.find(
    (option) => option.id.toLowerCase() === trimmed.toLowerCase()
  );
  return match?.label ?? trimmed;
}

/** Timeline row header icons — same as compose action buttons. */
export const ACTIVITY_CHAIN_KIND_ICON = {
  followUp: CalendarClock,
  interaction: CheckCircle2,
  systemLog: ScrollText,
} as const;

export const ACTIVITY_REMARKS_MAX_LENGTH = 100;