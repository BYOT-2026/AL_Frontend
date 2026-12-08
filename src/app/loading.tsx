export default function Loading() {
  return (
    <div
      className="text-muted-foreground flex min-h-dvh items-center justify-center text-sm"
      role="status"
      aria-live="polite"
    >
      Loading…
    </div>
  );
}
