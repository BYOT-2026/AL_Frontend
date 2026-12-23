import { updateActivity } from "@/features/activity";
import { listSalesOrderSlips } from "@/features/sales-order/api/sales-fulfillment";
import type { SlipDetail } from "@/features/sales-order/model/sales-fulfillment";

async function listAllSalesOrderSlips(orderId: string): Promise<SlipDetail[]> {
  const items: SlipDetail[] = [];
  let offset = 0;
  for (;;) {
    const page = await listSalesOrderSlips(orderId, offset);
    items.push(...page.items);
    if (page.items.length === 0 || items.length >= page.total) return items;
    offset += page.items.length;
  }
}

export async function closeFullyReturnedSampleFollowUps(
  orderId: string
): Promise<void> {
  const slips = await listAllSalesOrderSlips(orderId);
  const followUpIds = [
    ...new Set(
      slips
        .filter(
          (slip) =>
            slip.kind === "sample" &&
            slip.status === "returned" &&
            Boolean(slip.follow_up_activity_id)
        )
        .map((slip) => slip.follow_up_activity_id)
        .filter((id): id is string => Boolean(id))
    ),
  ];
  await Promise.all(
    followUpIds.map((activityId) =>
      updateActivity(activityId, { status: "success" })
    )
  );
}
