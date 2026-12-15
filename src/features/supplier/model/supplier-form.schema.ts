import { z } from "zod";

import { supplierGstTypeSchema } from "@/features/supplier/model/supplier.types";
import { masterActiveDisabledStatusSchema } from "@/lib/masters/master-record-status";
import { refineGstPartyForm } from "@/lib/forms/gst-party-form-validation";
import { refinePanWhenPresent } from "@/lib/forms/pan-form-validation";
import { DEFAULT_COUNTRY } from "@/lib/geo/india";

const supplierFormFieldsSchema = z.object({
  name: z.string().trim().min(1, "Supplier name is required").max(200),
  phone: z
    .string()
    .trim()
    .length(10, "Mobile number must be 10 digits")
    .regex(/^\d{10}$/, "Mobile number must be 10 digits"),
  email: z.string().trim().max(200).optional().or(z.literal("")),
  address: z.string().trim().max(500).optional().or(z.literal("")),
  gstin: z.string().trim().max(15).optional().or(z.literal("")),
  state: z.string().trim().max(100).optional().or(z.literal("")),
  pincode: z.string().trim().max(20).optional().or(z.literal("")),
  country: z.string().trim().max(100).optional().or(z.literal("")),
  gstType: supplierGstTypeSchema.optional().or(z.literal("")),
  pan: z.string().trim().max(10).optional().or(z.literal("")),
  status: masterActiveDisabledStatusSchema.optional(),
});

export const supplierFormSchema = supplierFormFieldsSchema.superRefine(
  (data, ctx) => {
    refineGstPartyForm(data, ctx);
    refinePanWhenPresent(data.pan, ctx);
  }
);

export type SupplierFormValues = z.infer<typeof supplierFormSchema>;

export const SUPPLIER_FORM_DEFAULTS: SupplierFormValues = {
  name: "",
  phone: "",
  email: "",
  address: "",
  gstin: "",
  state: "",
  pincode: "",
  country: DEFAULT_COUNTRY,
  gstType: "",
  pan: "",
  status: "active",
};