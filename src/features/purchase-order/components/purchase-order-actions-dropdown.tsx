"use client";

import { ChevronDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export type PurchaseOrderActionsDropdownProps = {
  busy?: boolean;
  onDownloadExcel?: () => void;
  onCancelPo?: () => void;
};

export function PurchaseOrderActionsDropdown({
  busy = false,
  onDownloadExcel,
  onCancelPo,
}: PurchaseOrderActionsDropdownProps) {
  const showDownload = onDownloadExcel != null;
  const showCancel = onCancelPo != null;
  if (!showDownload && !showCancel) {
    return null;
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={busy}
            className="shrink-0 gap-1.5"
          />
        }
      >
        Actions
        <ChevronDown className="size-4 opacity-50" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-max">
        {showDownload ? (
          <DropdownMenuItem onClick={onDownloadExcel}>
            Download as Excel
          </DropdownMenuItem>
        ) : null}
        {showCancel ? (
          <DropdownMenuItem variant="destructive" onClick={onCancelPo}>
            Cancel
          </DropdownMenuItem>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}