import { PurchaseOrderDetailPageClient } from "@/features/purchase-order";

export const instant = false;

type PageProps = {
  params: Promise<{ purchaseOrderId: string }>;
};

export default async function BuyingPurchaseOrderDetailPage({
  params,
}: PageProps) {
  const { purchaseOrderId } = await params;
  return (
    <PurchaseOrderDetailPageClient
      key={purchaseOrderId}
      purchaseOrderId={purchaseOrderId}
    />
  );
}