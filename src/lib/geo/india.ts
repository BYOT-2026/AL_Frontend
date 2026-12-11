export const PARTY_COUNTRY_INDIA = "India" as const;
export const PARTY_COUNTRY_OTHER = "Other" as const;
export const PARTY_STATE_OTHER = "Other" as const;

/** Default for new customer / supplier records. */
export const DEFAULT_COUNTRY = PARTY_COUNTRY_INDIA;

export const PARTY_COUNTRIES = [
  PARTY_COUNTRY_INDIA,
  PARTY_COUNTRY_OTHER,
] as const;

export type PartyCountry = (typeof PARTY_COUNTRIES)[number];

/** States and union territories (GST-aligned names). */
export const INDIAN_STATES = [
  "Andaman and Nicobar Islands",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Lakshadweep",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
] as const;

export type IndianState = (typeof INDIAN_STATES)[number];

const indianStateSet = new Set<string>(INDIAN_STATES);

export function isIndianState(value: string): value is IndianState {
  return indianStateSet.has(value);
}

export function isPartyCountry(value: string): value is PartyCountry {
  return value === PARTY_COUNTRY_INDIA || value === PARTY_COUNTRY_OTHER;
}

export function partyCountryFromApi(
  country: string | null | undefined
): PartyCountry {
  const trimmed = country?.trim();
  if (trimmed === PARTY_COUNTRY_INDIA) {
    return PARTY_COUNTRY_INDIA;
  }
  if (trimmed === PARTY_COUNTRY_OTHER) {
    return PARTY_COUNTRY_OTHER;
  }
  if (!trimmed || trimmed.toLowerCase() === PARTY_COUNTRY_INDIA.toLowerCase()) {
    return PARTY_COUNTRY_INDIA;
  }
  return PARTY_COUNTRY_OTHER;
}

export function partyStateWhenCountryChanges(
  nextCountry: PartyCountry,
  currentState: string
): string {
  if (nextCountry === PARTY_COUNTRY_OTHER) {
    return PARTY_STATE_OTHER;
  }
  if (currentState.trim() === PARTY_STATE_OTHER) {
    return "";
  }
  return currentState;
}

export function isValidPartyState(state: string, country: string): boolean {
  const trimmedState = state.trim();
  if (!trimmedState) {
    return false;
  }
  if (trimmedState === PARTY_STATE_OTHER) {
    return true;
  }
  if (country === PARTY_COUNTRY_OTHER) {
    return trimmedState === PARTY_STATE_OTHER;
  }
  return isIndianState(trimmedState);
}