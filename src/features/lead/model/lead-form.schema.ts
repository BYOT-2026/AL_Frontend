import { z } from "zod";

import { leadGstTypeSchema } from "@/features/lead/model/lead.types";
import {
  refineGstPartyForm,
  refineGstinWhenPresent,
  refinePartyStateCountry,
  REGISTERED_GST_TYPE,
} from "@/lib/forms/gst-party-form-validation";
import { refinePanWhenPresent } from "@/lib/forms/pan-form-validation";

const leadFormFieldsSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(200),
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
  gstType: leadGstTypeSchema.optional().or(z.literal("")),
  pan: z.string().trim().max(10).optional().or(z.literal("")),
});

export const leadFormSchema = leadFormFieldsSchema.superRefine((data, ctx) => {
  if (data.gstType === REGISTERED_GST_TYPE) {
    refineGstPartyForm(data, ctx);
  } else {
    refineGstinWhenPresent(data.gstin, ctx);
    refinePartyStateCountry(data, ctx);
  }
  refinePanWhenPresent(data.pan, ctx);
});

export type LeadFormValues = z.infer<typeof leadFormSchema>;

export const LEAD_FORM_DEFAULTS: LeadFormValues = {
  name: "",
  phone: "",
  email: "",
  address: "",
  gstin: "",
  state: "",
  pincode: "",
  country: "",
  gstType: "",
  pan: "",
};