import { SalesOrderDetailPageClient } from "@/features/sales-order";

export const instant = false;

type PageProps = {
  params: Promise<{ salesOrderId: string }>;
};

export default async function SellingSalesOrderDetailPage({ params }: PageProps) {
  const { salesOrderId } = await params;
  return (
    <SalesOrderDetailPageClient key={salesOrderId} salesOrderId={salesOrderId} />
  );
}