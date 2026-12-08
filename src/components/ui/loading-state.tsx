import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

export function LoadingState({
  label = "Loading…",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "text-muted-foreground flex min-h-24 flex-col items-center justify-center gap-2 text-sm",
        className
      )}
    >
      <Spinner />
      <span>{label}</span>
    </div>
  );
}
