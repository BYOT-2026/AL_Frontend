import { ErrorState } from "@/components/ui/error-state";

/**
 * Shown when navigation fails offline (Serwist document fallback).
 */
export default function OfflinePage() {
  return (
    <div className="flex min-h-dvh items-center justify-center p-6">
      <ErrorState
        title="You are offline"
        description="Reconnect to load Arkah Lighting. Cached screens may still be available from your last visit."
      />
    </div>
  );
}