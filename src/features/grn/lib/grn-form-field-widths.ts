import type { ItemComboboxGroup } from "@/components/erp/item-combobox";
import type { GrnFormLineValues } from "@/features/grn/model/grn-form.schema";
import { parseIsoDateLocal } from "@/features/grn/model/grn-form.schema";
import { grnFieldWidthCh } from "@/features/grn/model/grn-form-field-width";
import { stripGrnInvoiceEanEocFromText } from "@/features/grn/model/grn-invoice-identifiers";

type Option = { value: string; label: string };

export type GrnSupplierFieldWidths = {
  supplier: string;
  invoiceNo: string;
  invoiceDate: string;
};

export type GrnLineFieldWidths = {
  item: string;
  inwardQty: string;
  facility: string;
};

export function grnSupplierFieldWidths(input: {
  supplierId: string;
  supplierInvoiceNo: string;
  invoiceDate: string;
  extractedSupplierName?: string;
  supplierOptions: Option[];
}): GrnSupplierFieldWidths {
  const supplierLabel =
    input.supplierOptions.find((row) => row.value === input.supplierId)
      ?.label ?? "";
  const parsedInvoiceDate = parseIsoDateLocal(input.invoiceDate);
  const invoiceDateLabel = parsedInvoiceDate
    ? parsedInvoiceDate.toLocaleDateString(undefined, { dateStyle: "medium" })
    : input.invoiceDate;

  return {
    supplier: grnFieldWidthCh(
      [
        supplierLabel,
        stripGrnInvoiceEanEocFromText(input.extractedSupplierName ?? ""),
        "Select supplier…",
        "Map to supplier…",
        "Loading suppliers…",
      ],
      { floor: 14, cap: 42 }
    ),
    invoiceNo: grnFieldWidthCh(
      [input.supplierInvoiceNo, "e.g. INV-2401"],
      { floor: 12, cap: 42 }
    ),
    invoiceDate: grnFieldWidthCh([invoiceDateLabel, "Pick a date"], {
      floor: 14,
      cap: 22,
    }),
  };
}

export function grnLineFieldWidths(input: {
  lines: GrnFormLineValues[];
  itemComboboxGroups: ItemComboboxGroup[];
  facilityOptions: Option[];
}): GrnLineFieldWidths {
  const flatItems = input.itemComboboxGroups.flatMap((group) => group.items);

  const itemLabels = [
    "Search items…",
    "Map to item master…",
    "Loading items…",
    "Edit Item",
  ];
  const qtyLabels: string[] = [];
  const facilityLabels = ["Select facility…", "Loading…"];

  for (const line of input.lines) {
    if (line.qty?.trim()) qtyLabels.push(line.qty.trim());
    if (line.invoiceLabel?.trim()) {
      itemLabels.push(
        stripGrnInvoiceEanEocFromText(line.invoiceLabel.trim())
      );
    }
    if (line.itemId.trim()) {
      const item = flatItems.find((row) => row.id === line.itemId);
      if (item?.itemName) itemLabels.push(item.itemName);
    }
    if (line.facilityId.trim()) {
      const facility = input.facilityOptions.find(
        (row) => row.value === line.facilityId
      );
      if (facility?.label) facilityLabels.push(facility.label);
    }
  }

  return {
    item: grnFieldWidthCh(itemLabels, { floor: 12, cap: 40 }),
    inwardQty: grnFieldWidthCh(qtyLabels, { floor: 6, cap: 14 }),
    facility: grnFieldWidthCh(facilityLabels, { floor: 12, cap: 32 }),
  };
}