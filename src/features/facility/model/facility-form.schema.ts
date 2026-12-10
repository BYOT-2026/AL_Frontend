import { z } from "zod";

import { facilityKindSchema } from "@/features/facility/model/facility.types";

export const facilityFormSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  kind: facilityKindSchema,
  address: z.string().trim().max(500).optional().or(z.literal("")),
  phone: z.string().trim().max(32).optional().or(z.literal("")),
});

export type FacilityFormValues = z.infer<typeof facilityFormSchema>;

export const FACILITY_FORM_DEFAULTS: FacilityFormValues = {
  name: "",
  kind: "store",
  address: "",
  phone: "",
};