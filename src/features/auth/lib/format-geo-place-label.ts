/** Shared locality fields (BigDataCloud IP / reverse geocode). */
export type GeoPlaceFields = {
  locality?: string;
  city?: string;
  principalSubdivision?: string;
  countryName?: string;
};

/**
 * Human-readable `geo_place` — prefers suburb/locality + city, skips state duplicated as city.
 */
export function formatGeoPlaceFromReverseGeocode(
  data: GeoPlaceFields
): string | undefined {
  const locality = data.locality?.trim();
  const city = data.city?.trim();
  const state = data.principalSubdivision?.trim();
  const country = data.countryName?.trim();

  const primary =
    (locality && locality !== state ? locality : undefined) ??
    (city && city !== state ? city : undefined) ??
    locality ??
    city;

  const parts: string[] = [];
  if (primary) parts.push(primary);
  if (state && state !== primary) parts.push(state);
  if (country && country !== primary && country !== state) parts.push(country);

  const label = parts.join(", ").trim();
  return label.length > 0 ? label : undefined;
}