import { z } from "zod";

import {
  DEFAULT_COUNTRY,
  isValidPartyState,
  PARTY_COUNTRY_OTHER,
} from "@/lib/geo/india";

export const REGISTERED_GST_TYPE = "regular" as const;

export const GSTIN_CHARACTER_LENGTH = 15;

export const GSTIN_EXACT_LENGTH_MESSAGE = `GSTIN must be exactly ${GSTIN_CHARACTER_LENGTH} characters`;

export const GSTIN_UPPERCASE_MESSAGE = "GSTIN must use capital letters only";

export function isRegisteredGstType(gstType: string | undefined): boolean {
  return gstType === REGISTERED_GST_TYPE;
}

/** When GSTIN is non-empty it must be exactly 15 characters (after trim). */
export function refineGstinWhenPresent(
  gstin: string | undefined,
  ctx: z.RefinementCtx
): void {
  const value = gstin?.trim() ?? "";
  if (value.length === 0) {
    return;
  }

  if (/[a-z]/.test(value)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: GSTIN_UPPERCASE_MESSAGE,
      path: ["gstin"],
    });
    return;
  }

  if (value.length !== GSTIN_CHARACTER_LENGTH) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: GSTIN_EXACT_LENGTH_MESSAGE,
      path: ["gstin"],
    });
  }
}

export type GstPartyRegisteredFields = {
  gstType?: string;
  gstin?: string;
  address?: string;
  state?: string;
  pincode?: string;
  country?: string;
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
  refineGstinWhenPresent(data.gstin, ctx);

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
  data: { state?: string; country?: string },
  ctx: z.RefinementCtx
): void {
  const state = data.state?.trim() ?? "";
  if (!state) {
    return;
  }

  const countryForState = data.country?.trim() || DEFAULT_COUNTRY;
  if (!isValidPartyState(state, countryForState)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message:
        countryForState === PARTY_COUNTRY_OTHER
          ? 'State must be "Other" when country is Other'
          : "Select a state",
      path: ["state"],
    });
  }
}

export function partyCountryForWire(country: string | undefined): string | null {
  const trimmed = country?.trim() ?? "";
  return trimmed === "" ? null : trimmed;
}