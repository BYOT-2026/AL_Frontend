import { ContentArea, PageContainer } from "@/components/layouts/page";
import { Skeleton } from "@/components/ui/skeleton";
import { GLASS_TABLE_SHELL_CLASS } from "@/lib/status-styles";
import { cn } from "@/lib/utils";

export type PageContentSkeletonProps = {
  className?: string;
  /** Table-shaped placeholder (lists) or form-shaped (profile). */
  variant?: "table" | "form";
};

/**
 * Content-slot loading placeholder — Storybook Skeleton composition.
 * Used while a route segment or query is pending; shell stays mounted.
 */
export function PageContentSkeleton({
  className,
  variant = "table",
}: PageContentSkeletonProps) {
  if (variant === "form") {
    return (
      <PageContainer className={cn(className)}>
        <ContentArea className="gap-6">
          <div
            role="status"
            aria-busy="true"
            aria-label="Loading"
            className="flex flex-col gap-6 sm:flex-row sm:items-start"
          >
            <Skeleton className="size-28 shrink-0 rounded-full" />
            <div className="flex w-full max-w-md flex-col gap-3">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-8 w-full" />
              <Skeleton className="mt-2 h-9 w-32" />
            </div>
          </div>
        </ContentArea>
      </PageContainer>
    );
  }

  return (
    <PageContainer className={cn(className)}>
      <ContentArea className="gap-6">
        <div
          role="status"
          aria-busy="true"
          aria-label="Loading"
          className={cn(GLASS_TABLE_SHELL_CLASS, "w-full space-y-3 p-3")}
        >
          <div className="grid grid-cols-3 gap-3 px-1">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-4 w-24" />
          </div>
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="grid grid-cols-3 gap-3">
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-full" />
            </div>
          ))}
        </div>
      </ContentArea>
    </PageContainer>
  );
}
