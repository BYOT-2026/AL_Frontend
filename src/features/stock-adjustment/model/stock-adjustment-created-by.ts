export function formatStockAdjustmentCreatedBy(
  userId: string,
  nameByUserId?: Readonly<Record<string, string>>
): string {
  const label = nameByUserId?.[userId]?.trim();
  if (label) return label;
  return "—";
}