export type NominatimAddress = {
  neighbourhood?: string;
  suburb?: string;
  quarter?: string;
  city_district?: string;
  borough?: string;
  hamlet?: string;
  village?: string;
  town?: string;
  city?: string;
  county?: string;
  state_district?: string;
  state?: string;
  country?: string;
};

function pickFirst(...values: Array<string | undefined>): string | undefined {
  for (const value of values) {
    const trimmed = value?.trim();
    if (trimmed) return trimmed;
  }
  return undefined;
}

function pushUnique(parts: string[], value: string | undefined) {
  const trimmed = value?.trim();
  if (!trimmed) return;
  if (parts.some((part) => part.toLowerCase() === trimmed.toLowerCase())) return;
  parts.push(trimmed);
}

/**
 * Login audit `geo_place` from Nominatim `address` — suburb/neighbourhood before city.
 */
export function formatGeoPlaceFromAddress(
  address: NominatimAddress | undefined
): string | undefined {
  if (!address) return undefined;

  const fine = pickFirst(
    address.neighbourhood,
    address.suburb,
    address.quarter,
    address.city_district,
    address.borough,
    address.hamlet,
    address.village
  );
  const city = pickFirst(address.city, address.town, address.village);
  const state = pickFirst(address.state, address.state_district, address.county);
  const country = pickFirst(address.country);

  const parts: string[] = [];

  if (fine && city && fine.toLowerCase() !== city.toLowerCase()) {
    pushUnique(parts, fine);
    pushUnique(parts, city);
  } else {
    pushUnique(parts, fine ?? city);
  }

  pushUnique(parts, state);
  pushUnique(parts, country);

  const label = parts.join(", ").trim();
  return label.length > 0 ? label : undefined;
}