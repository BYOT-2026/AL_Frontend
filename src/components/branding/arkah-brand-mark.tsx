import { cn } from "@/lib/utils";

/**
 * Arkah logomark — same geometry as `public/brand/icon.svg` (Foundations / PWA).
 */
export function ArkahBrandMark({
  className,
  title = "Arkah",
}: {
  className?: string;
  /** Accessible name when the mark is decorative in a larger labeled group, pass `title=""`. */
  title?: string;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 512 512"
      role="img"
      aria-hidden={title ? undefined : true}
      aria-label={title || undefined}
      className={cn("size-8 shrink-0", className)}
    >
      <rect width="512" height="512" rx="112" className="fill-[#09090b]" />
      <path
        d="M96 344c48-120 112-184 160-184s112 64 160 184"
        fill="none"
        stroke="var(--brand-ray-color)"
        strokeWidth={36}
        strokeLinecap="round"
      />
      <path
        d="M176 128h160"
        fill="none"
        stroke="var(--brand-ray-color)"
        strokeOpacity={0.85}
        strokeWidth={28}
        strokeLinecap="round"
      />
    </svg>
  );
}