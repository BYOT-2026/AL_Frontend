import { z } from "zod";

export const supplierFormSchema = z.object({
  name: z.string().trim().min(1, "Supplier name is required").max(200),
  contactName: z.string().trim().min(1, "Contact name is required").max(200),
  mobileNumber: z
    .string()
    .trim()
    .length(10, "Mobile number must be 10 digits")
    .regex(/^\d{10}$/, "Mobile number must be 10 digits"),
  gstin: z.string().trim().max(15).optional().or(z.literal("")),
  address: z.string().trim().min(1, "Address is required").max(500),
});

export type SupplierFormValues = z.infer<typeof supplierFormSchema>;

export const SUPPLIER_FORM_DEFAULTS: SupplierFormValues = {
  name: "",
  contactName: "",
  mobileNumber: "",
  gstin: "",
  address: "",
};