import type {
  GrnCreateRequest,
  GrnDetail,
  GrnSubmitRequest,
  GrnUpdateRequest,
} from "@/features/grn/model/grn.types";
import {
  createEmptyGrnLine,
  formatIsoDateLocal,
  grnFormToApiLines,
  todayIsoDateLocal,
  type GrnFormValues,
} from "@/features/grn/model/grn-form.schema";
import { formatInventoryQtyForFormInput } from "@/lib/inventory/format-inventory-qty";

function grnInvoiceDateForForm(value: string | null | undefined): string {
  if (!value?.trim()) return todayIsoDateLocal();
  const trimmed = value.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  const parsed = Date.parse(trimmed);
  if (!Number.isFinite(parsed)) return todayIsoDateLocal();
  return formatIsoDateLocal(new Date(parsed));
}

export function grnDetailToFormValues(grn: GrnDetail): GrnFormValues {
  return {
    supplierId: grn.supplierId ?? "",
    supplierInvoiceNo: grn.invoiceNumber ?? "",
    invoiceDate: grnInvoiceDateForForm(grn.invoiceDate),
    lines:
      grn.lines.length > 0
        ? grn.lines.map((line) => ({
            itemId: line.itemId,
            facilityId: line.facilityId,
            qty: formatInventoryQtyForFormInput(line.qty),
          }))
        : [createEmptyGrnLine()],
  };
}

export function grnFormToCreateRequest(
  values: GrnFormValues,
  options: { submit: boolean; idempotencyKey: string }
): GrnCreateRequest {
  return {
    supplier_id: values.supplierId,
    invoice_number: values.supplierInvoiceNo.trim(),
    invoice_date: values.invoiceDate,
    lines: grnFormToApiLines(values.lines),
    idempotency_key: options.idempotencyKey,
    submit: options.submit,
  };
}

export function grnFormToUpdateRequest(values: GrnFormValues): GrnUpdateRequest {
  return {
    supplier_id: values.supplierId,
    invoice_number: values.supplierInvoiceNo.trim(),
    invoice_date: values.invoiceDate,
    lines: grnFormToApiLines(values.lines),
  };
}

export function grnFormToSubmitRequest(values: GrnFormValues): GrnSubmitRequest {
  const lines = grnFormToApiLines(values.lines);
  return { lines: lines.length > 0 ? lines : null };
}