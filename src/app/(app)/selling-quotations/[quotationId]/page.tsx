import { CreateQuotationPageClient } from "@/features/quotation";

export const instant = false;

type PageProps = {
  params: Promise<{ quotationId: string }>;
};

export default async function SellingQuotationDetailPage({ params }: PageProps) {
  const { quotationId } = await params;
  return (
    <CreateQuotationPageClient key={quotationId} quotationId={quotationId} />
  );
}