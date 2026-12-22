"use client";

import { useState } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, X } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FormField } from "@/components/ui/form-field";
import { SearchableSelect } from "@/components/ui/searchable-select";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { recordSalesReturn } from "@/features/sales-order/api/record-sales-order-action";
import { listSalesOrderSlips } from "@/features/sales-order/api/sales-fulfillment";
import {
  stockReturnFormSchema,
  type StockReturnForm,
} from "@/features/sales-order/model/sales-order-record-actions";
import { salesDateToday } from "@/features/sales-order/model/sales-fulfillment";
import {
  salesOrderLineIsService,
  type SalesOrderDetail,
} from "@/features/sales-order/model/sales-order.types";
import type { FacilityBreakdownDirectory } from "@/lib/inventory/facility-breakdown";
import { createQueryKey } from "@/lib/query/query-keys";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";

const emptyLine = { itemId: "", facilityId: "", quantity: "" };

export function SalesOrderReturnDialog({
  order,
  directory,
  onClose,
  onSaved,
}: {
  order: SalesOrderDetail;
  directory: FacilityBreakdownDirectory;
  onClose: () => void;
  onSaved: (message: string) => Promise<void>;
}) {
  const [error, setError] = useState("");
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const form = useForm<StockReturnForm>({
    resolver: zodResolver(stockReturnFormSchema),
    defaultValues: {
      kind: "material_return",
      date: salesDateToday(),
      remarks: "",
      lines: [{ ...emptyLine }],
    },
  });
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "lines",
  });
  const { errors, isSubmitting } = form.formState;
  const slips = useQuery({
    queryKey: createQueryKey("sales-orders", order.id, "slips", 0),
    queryFn: () => listSalesOrderSlips(order.id),
  });
  const items = new Map(
    order.lines
      .filter((line) => !salesOrderLineIsService(line))
      .map((line) => [
        line.itemId,
        line.itemName ?? line.skuCode ?? line.itemId,
      ])
  );
  for (const slip of slips.data?.items ?? []) {
    for (const line of slip.lines) {
      for (const accessory of line.accessories)
        items.set(accessory.item_id, accessory.item_name);
    }
  }
  const itemOptions = [...items].map(([value, label]) => ({ value, label }));
  const facilityOptions = directory.locations.map((facility) => ({
    value: facility.id,
    label: facility.name,
  }));
  const submit = form.handleSubmit(async (values) => {
    setError("");
    let message = "Return recorded.";
    try {
      const result = await recordSalesReturn(order.id, {
        kind: values.kind,
        return_date: values.date,
        remarks: values.remarks || null,
        idempotency_key: idempotencyKey,
        lines: values.lines.map((line) => ({
          item_id: line.itemId,
          facility_id: line.facilityId,
          qty: line.quantity,
        })),
      });
      if (result.success && result.data.status === "pending_approval")
        message = "Sales return recorded and waiting for approval.";
    } catch (failure) {
      setError(userFacingApiMessage(failure));
      return;
    }
    onClose();
    await onSaved(message);
  });

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !isSubmitting) onClose();
      }}
    >
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Record Return</DialogTitle>
          <DialogDescription>
            {order.salesOrderNumber.toUpperCase()} ·{" "}
            {order.customerName ?? order.refName}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <FormField
              label="Return type"
              htmlFor="return-kind"
              required
              error={errors.kind?.message}
            >
              <Controller
                control={form.control}
                name="kind"
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={(value) => {
                      if (
                        value === "material_return" ||
                        value === "sales_return"
                      )
                        field.onChange(value);
                    }}
                  >
                    <SelectTrigger id="return-kind" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="material_return">
                        Material Return
                      </SelectItem>
                      <SelectItem value="sales_return">Sales Return</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </FormField>
            <FormField
              label="Return date"
              htmlFor="return-date"
              required
              error={errors.date?.message}
            >
              <Input id="return-date" type="date" {...form.register("date")} />
            </FormField>
          </div>
          <div className="space-y-3">
            {fields.map((row, index) => (
              <div
                key={row.id}
                className="grid items-start gap-2 rounded-lg border p-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_6rem_auto]"
              >
                <FormField
                  label="Item"
                  htmlFor={`return-item-${index}`}
                  required
                  error={errors.lines?.[index]?.itemId?.message}
                >
                  <Controller
                    control={form.control}
                    name={`lines.${index}.itemId`}
                    render={({ field }) => (
                      <SearchableSelect
                        id={`return-item-${index}`}
                        value={field.value}
                        onValueChange={field.onChange}
                        options={itemOptions}
                        placeholder="Select item"
                      />
                    )}
                  />
                </FormField>
                <FormField
                  label="Return to facility"
                  htmlFor={`return-facility-${index}`}
                  required
                  error={errors.lines?.[index]?.facilityId?.message}
                >
                  <Controller
                    control={form.control}
                    name={`lines.${index}.facilityId`}
                    render={({ field }) => (
                      <SearchableSelect
                        id={`return-facility-${index}`}
                        value={field.value}
                        onValueChange={field.onChange}
                        options={facilityOptions}
                        placeholder="Select facility"
                        disabled={directory.status === "loading"}
                      />
                    )}
                  />
                </FormField>
                <FormField
                  label="Quantity"
                  htmlFor={`return-qty-${index}`}
                  required
                  error={errors.lines?.[index]?.quantity?.message}
                >
                  <Input
                    id={`return-qty-${index}`}
                    inputMode="decimal"
                    {...form.register(`lines.${index}.quantity`)}
                  />
                </FormField>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="mt-6"
                  aria-label={`Remove return line ${index + 1}`}
                  disabled={fields.length === 1 || isSubmitting}
                  onClick={() => remove(index)}
                >
                  <X />
                </Button>
              </div>
            ))}
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={fields.length >= 100 || isSubmitting}
              onClick={() => append({ ...emptyLine })}
            >
              <Plus /> Add item
            </Button>
          </div>
          {directory.status === "unavailable" && (
            <p className="text-muted-foreground text-xs">
              Full facility list unavailable.
            </p>
          )}
          <FormField
            label="Remarks"
            htmlFor="return-remarks"
            error={errors.remarks?.message}
          >
            <Textarea id="return-remarks" {...form.register("remarks")} />
          </FormField>
          {error && (
            <p role="alert" className="text-destructive text-sm">
              {error}
            </p>
          )}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || facilityOptions.length === 0}
            >
              {isSubmitting ? "Saving…" : "Record Return"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
