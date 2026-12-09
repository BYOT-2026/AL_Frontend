import { PageContentSkeleton } from "@/components/layouts/page-content-skeleton";

/**
 * Content-slot fallback while a segment loads — shell stays mounted.
 * Skeleton until the page is ready (Storybook Data Display / Skeleton).
 */
export default function AppSectionLoading() {
  return <PageContentSkeleton />;
}
