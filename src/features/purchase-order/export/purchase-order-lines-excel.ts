import type { PurchaseOrderExcelExportRow } from "@/features/purchase-order/model/purchase-order-excel-export";

function triggerBrowserFileDownload(blob: Blob, filename: string): void {
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = filename;
  anchor.rel = "noopener";
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(objectUrl);
}

export async function purchaseOrderLinesExcelBlob(
  rows: readonly PurchaseOrderExcelExportRow[]
): Promise<Blob> {
  const ExcelJS = (await import("exceljs")).default;
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet("Purchase order");

  for (const row of rows) {
    worksheet.addRow([row.partNumber, row.quantity]);
  }

  worksheet.getColumn(1).width = 28;
  worksheet.getColumn(2).width = 14;

  const buffer = await workbook.xlsx.writeBuffer();
  return new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
}

export async function downloadPurchaseOrderLinesExcel(
  rows: readonly PurchaseOrderExcelExportRow[],
  filename: string
): Promise<void> {
  const blob = await purchaseOrderLinesExcelBlob(rows);
  triggerBrowserFileDownload(blob, filename);
}