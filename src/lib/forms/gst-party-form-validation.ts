import { z } from "zod";

import {
  DEFAULT_COUNTRY,
  isPartyCountry,
  isValidPartyState,
  PARTY_COUNTRY_OTHER,
} from "@/lib/geo/india";

export const REGISTERED_GST_TYPE = "regular" as const;

export function isRegisteredGstType(gstType: string | undefined): boolean {
  return gstType === REGISTERED_GST_TYPE;
}

export type GstPartyRegisteredFields = {
  gstType: string;
  gstin: string;
  address: string;
  state: string;
  pincode: string;
  country: string;
};

const registeredFieldRules: Array<{
  key: keyof Omit<GstPartyRegisteredFields, "gstType">;
  message: string;
}> = [
  { key: "gstin", message: "GSTIN is required when GST registration is registered" },
  { key: "address", message: "Address is required when GST registration is registered" },
  { key: "state", message: "State is required when GST registration is registered" },
  { key: "pincode", message: "Pincode is required when GST registration is registered" },
  { key: "country", message: "Country is required when GST registration is registered" },
];

/** Customer / supplier — GST type required; registered GST requires tax + address fields. */
export function refineGstPartyForm<T extends GstPartyRegisteredFields>(
  data: T,
  ctx: z.RefinementCtx
): void {
  if (!data.gstType?.trim()) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "GST registration is required",
      path: ["gstType"],
    });
    return;
  }

  if (data.gstType !== REGISTERED_GST_TYPE) {
    return;
  }

  for (const { key, message } of registeredFieldRules) {
    if (!data[key]?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message,
        path: [key],
      });
    }
  }

  refinePartyStateCountry(data, ctx);
}

/** India / Other country and matching state rules when values are present. */
export function refinePartyStateCountry(
  data: { state: string; country: string },
  ctx: z.RefinementCtx
): void {
  const country = data.country?.trim() ?? "";
  if (country && !isPartyCountry(country)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Select India or Other",
      path: ["country"],
    });
  }

  const state = data.state?.trim() ?? "";
  if (!state) {
    return;
  }

  const countryForState = country || DEFAULT_COUNTRY;
  if (!isValidPartyState(state, countryForState)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message:
        countryForState === PARTY_COUNTRY_OTHER
          ? 'State must be "Other" when country is Other'
          : "Select a valid state or Other",
      path: ["state"],
    });
  }
}

export function partyCountryForWire(
  country: string | undefined
): typeof DEFAULT_COUNTRY | typeof PARTY_COUNTRY_OTHER {
  const trimmed = country?.trim() ?? "";
  if (trimmed === PARTY_COUNTRY_OTHER) {
    return PARTY_COUNTRY_OTHER;
  }
  if (isPartyCountry(trimmed)) {
    return trimmed;
  }
  return DEFAULT_COUNTRY;
}