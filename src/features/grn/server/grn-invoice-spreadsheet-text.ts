import * as XLSX from "xlsx";

/** Flatten workbook sheets to TSV for LLM extraction (server-only). */
export function grnInvoiceSpreadsheetToText(bytes: Buffer): string {
  const workbook = XLSX.read(bytes, { type: "buffer", cellDates: true });
  const sections: string[] = [];

  for (const sheetName of workbook.SheetNames) {
    const sheet = workbook.Sheets[sheetName];
    if (!sheet) continue;
    const rows = XLSX.utils.sheet_to_json<string[]>(sheet, {
      header: 1,
      defval: "",
      raw: false,
    }) as string[][];
    const lines = rows
      .map((row) =>
        row
          .map((cell) => String(cell ?? "").trim())
          .filter((cell) => cell.length > 0)
          .join("\t")
      )
      .filter((line) => line.length > 0);
    if (lines.length === 0) continue;
    sections.push(`Sheet: ${sheetName}\n${lines.join("\n")}`);
  }

  return sections.join("\n\n").trim();
}