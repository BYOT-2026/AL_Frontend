import { notFound } from "next/navigation";

import { CreateGrnPageClient } from "@/features/grn/components/create-grn-page-client";
import { apiIdSchema } from "@/lib/api/id";

export const instant = false;

type PageProps = {
  params: Promise<{ grnId: string }>;
};

export default async function BuyingGrnDetailPage({ params }: PageProps) {
  const { grnId } = await params;
  const parsed = apiIdSchema.safeParse(grnId);
  if (!parsed.success || grnId === "new") {
    notFound();
  }

  return <CreateGrnPageClient grnId={parsed.data} />;
}