import { getPublicEnv } from "@/config/env";

function parseCoordinate(
  raw: string | null,
  min: number,
  max: number
): number | null {
  if (raw == null || raw.trim() === "") return null;
  const value = Number(raw);
  if (!Number.isFinite(value) || value < min || value > max) return null;
  return value;
}

/**
 * Same-origin Nominatim reverse proxy — browsers cannot send OSM's required User-Agent.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const latitude = parseCoordinate(searchParams.get("lat"), -90, 90);
  const longitude = parseCoordinate(searchParams.get("lon"), -180, 180);

  if (latitude == null || longitude == null) {
    return Response.json(
      { error: { message: "Valid lat and lon query parameters are required." } },
      { status: 400 }
    );
  }

  const { appName } = getPublicEnv();
  const upstream = new URL("https://nominatim.openstreetmap.org/reverse");
  upstream.searchParams.set("lat", String(latitude));
  upstream.searchParams.set("lon", String(longitude));
  upstream.searchParams.set("format", "json");
  upstream.searchParams.set("zoom", "18");
  upstream.searchParams.set("addressdetails", "1");
  upstream.searchParams.set("accept-language", "en");

  const upstreamResponse = await fetch(upstream.toString(), {
    headers: {
      Accept: "application/json",
      "User-Agent": `${appName}/1.0 (login audit; same-origin proxy)`,
    },
    cache: "no-store",
  });

  if (!upstreamResponse.ok) {
    return new Response(null, { status: upstreamResponse.status });
  }

  const body = await upstreamResponse.text();
  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "private, no-store",
    },
  });
}