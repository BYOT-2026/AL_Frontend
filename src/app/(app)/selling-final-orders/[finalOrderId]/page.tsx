import { FinalOrderPageClient } from "@/features/sales-order";

export const instant = false;

export default async function FinalOrderPage({
  params,
}: {
  params: Promise<{ finalOrderId: string }>;
}) {
  const { finalOrderId } = await params;
  return (
    <FinalOrderPageClient key={finalOrderId} finalOrderId={finalOrderId} />
  );
}
