import { PageContentSkeleton } from "@/components/layouts/page-content-skeleton";

export default function Loading() {
  return (
    <div className="bg-background text-foreground min-h-dvh">
      <PageContentSkeleton />
    </div>
  );
}
