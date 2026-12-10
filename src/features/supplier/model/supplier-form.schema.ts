import { z } from "zod";

export const supplierFormSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(200),
  gstin: z.string().trim().max(15).optional().or(z.literal("")),
  address: z.string().trim().max(500).optional().or(z.literal("")),
  contact: z.string().trim().max(200).optional().or(z.literal("")),
});

export type SupplierFormValues = z.infer<typeof supplierFormSchema>;

export const SUPPLIER_FORM_DEFAULTS: SupplierFormValues = {
  name: "",
  gstin: "",
  address: "",
  contact: "",
};