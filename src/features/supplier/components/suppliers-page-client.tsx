"use client";

import * as React from "react";
import { toast } from "sonner";

import { MasterListPlaceholderScreen } from "@/features/masters";
import { SupplierDialog } from "@/features/supplier/components/supplier-dialog";
import type { SupplierFormValues } from "@/features/supplier/model/supplier-form.schema";
import { supplierNameKey } from "@/features/supplier/model/supplier-name-uniqueness";

/** Suppliers list — API wiring paused; create dialog collects the agreed field set. */
export function SuppliersPageClient() {
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [localSupplierNames, setLocalSupplierNames] = React.useState<string[]>([]);

  const handleCreate = React.useCallback(() => {
    setDialogOpen(true);
  }, []);

  const handleSubmitForm = React.useCallback(async (values: SupplierFormValues) => {
    const name = values.name.trim();
    const key = supplierNameKey(name);
    setLocalSupplierNames((prev) =>
      prev.some((n) => supplierNameKey(n) === key) ? prev : [...prev, name]
    );
    toast.message("Supplier not saved", {
      description: "This screen is not connected to the API yet.",
    });
  }, []);

  return (
    <>
      <MasterListPlaceholderScreen
        title="Suppliers"
        createButtonLabel="+ New Supplier"
        onCreate={handleCreate}
      />
      {dialogOpen ? (
        <SupplierDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          mode="create"
          existingSupplierNames={localSupplierNames}
          onSubmitForm={handleSubmitForm}
        />
      ) : null}
    </>
  );
}