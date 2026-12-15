"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

const MAX_PREVIEW_ROWS = 150;
const MAX_PREVIEW_COLS = 20;

type EnquirySpreadsheetMediaPreviewProps = {
  href: string;
  label: string;
  className?: string;
  /** When false, table grows and a parent scrollport handles overflow (avoids nested scrollbars). */
  embedScroll?: boolean;
};

type PreviewState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | {
      status: "ready";
      sheetName: string;
      rows: string[][];
      truncated: boolean;
    };

export function EnquirySpreadsheetMediaPreview({
  href,
  label,
  className,
  embedScroll = true,
}: EnquirySpreadsheetMediaPreviewProps) {
  const [preview, setPreview] = React.useState<PreviewState>({
    status: "loading",
  });

  React.useEffect(() => {
    let cancelled = false;

    async function load() {
      setPreview({ status: "loading" });
      try {
        const response = await fetch(href, { credentials: "include" });
        if (!response.ok) {
          throw new Error(`Could not load file (${response.status})`);
        }
        const buffer = await response.arrayBuffer();
        const XLSX = await import("xlsx");
        const workbook = XLSX.read(buffer, { type: "array", cellDates: true });
        const sheetName = workbook.SheetNames[0];
        if (!sheetName) {
          throw new Error("The spreadsheet has no sheets.");
        }
        const sheet = workbook.Sheets[sheetName];
        if (!sheet) {
          throw new Error("The spreadsheet sheet could not be read.");
        }
        const rawRows = XLSX.utils.sheet_to_json<string[]>(sheet, {
          header: 1,
          defval: "",
          raw: false,
        }) as string[][];
        const normalized = rawRows.map((row) =>
          row.map((cell) => String(cell ?? "").trim())
        );
        const nonEmptyRows = normalized.filter((row) =>
          row.some((cell) => cell !== "")
        );
        const colCount = nonEmptyRows.reduce(
          (max, row) => Math.max(max, row.length),
          0
        );
        const truncated =
          nonEmptyRows.length > MAX_PREVIEW_ROWS || colCount > MAX_PREVIEW_COLS;
        const rows = nonEmptyRows
          .slice(0, MAX_PREVIEW_ROWS)
          .map((row) => row.slice(0, MAX_PREVIEW_COLS));

        if (!cancelled) {
          setPreview({
            status: "ready",
            sheetName,
            rows,
            truncated,
          });
        }
      } catch (error) {
        if (!cancelled) {
          setPreview({
            status: "error",
            message:
              error instanceof Error
                ? error.message
                : "Could not preview this spreadsheet.",
          });
        }
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [href]);

  if (preview.status === "loading") {
    return (
      <p className="text-muted-foreground px-2 text-sm" aria-live="polite">
        Loading spreadsheet…
      </p>
    );
  }

  if (preview.status === "error") {
    return (
      <p className="text-destructive px-2 text-center text-sm" role="alert">
        {preview.message}
      </p>
    );
  }

  if (preview.rows.length === 0) {
    return (
      <p className="text-muted-foreground px-2 text-sm">This sheet is empty.</p>
    );
  }

  const columnCount = preview.rows.reduce(
    (max, row) => Math.max(max, row.length),
    0
  );

  return (
    <div
      className={cn(
        "flex w-full min-w-full flex-col gap-2",
        embedScroll && "h-[min(28rem,55vh)]",
        className
      )}
    >
      <p className="text-muted-foreground shrink-0 truncate px-1 text-xs">
        {preview.sheetName}
        {preview.truncated ? " · showing first rows/columns" : ""}
      </p>
      <div
        className={cn(
          "bg-background min-h-0 w-full min-w-full",
          embedScroll
            ? "flex-1 overflow-auto"
            : "overflow-x-auto overflow-y-visible"
        )}
      >
        <table
          className="bg-background w-max min-w-full border-collapse text-left text-xs"
          aria-label={`Spreadsheet preview for ${label}`}
        >
          <tbody>
            {preview.rows.map((row, rowIndex) => (
              <tr
                key={`row-${rowIndex}`}
                className="border-border/60 border-b last:border-b-0"
              >
                {Array.from({ length: columnCount }, (_, colIndex) => (
                  <td
                    key={`cell-${rowIndex}-${colIndex}`}
                    className="border-border/40 max-w-[12rem] truncate border-r px-2 py-1 align-top whitespace-nowrap last:border-r-0"
                    title={row[colIndex] ?? ""}
                  >
                    {row[colIndex] ?? ""}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}