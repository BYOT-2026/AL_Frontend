type ReverseGeocodeClientResponse = {
  locality?: string;
  city?: string;
  principalSubdivision?: string;
  countryName?: string;
};

/**
 * Human-readable label for login audit (`geo_place`), client-side reverse geocode.
 */
export function formatGeoPlaceFromReverseGeocode(
  data: ReverseGeocodeClientResponse
): string | undefined {
  const parts = [
    data.locality,
    data.city,
    data.principalSubdivision,
    data.countryName,
  ].filter((part): part is string => Boolean(part && part.trim()));

  const unique = parts.filter(
    (part, index) => parts.findIndex((other) => other === part) === index
  );

  const label = unique.join(", ").trim();
  return label.length > 0 ? label : undefined;
}

export async function resolveGeoPlace(
  latitude: number,
  longitude: number,
  options?: { signal?: AbortSignal }
): Promise<string | undefined> {
  const url = new URL(
    "https://api.bigdatacloud.net/data/reverse-geocode-client"
  );
  url.searchParams.set("latitude", String(latitude));
  url.searchParams.set("longitude", String(longitude));
  url.searchParams.set("localityLanguage", "en");

  const response = await fetch(url, {
    method: "GET",
    signal: options?.signal,
  });
  if (!response.ok) return undefined;

  const data = (await response.json()) as ReverseGeocodeClientResponse;
  return formatGeoPlaceFromReverseGeocode(data);
}