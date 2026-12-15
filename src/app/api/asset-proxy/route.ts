import {
  parseAllowedUpstreamMediaUrl,
} from "@/lib/api/media-asset-proxy";

const MAX_PROXY_BYTES = 25 * 1024 * 1024;

/**
 * Same-origin proxy for enquiry requirement files on Supabase Storage (and
 * similar). Browser `fetch` cannot read those URLs when storage CORS blocks
 * the app origin.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawUrl = searchParams.get("url");
  if (!rawUrl) {
    return Response.json(
      { error: { message: "url query parameter is required." } },
      { status: 400 }
    );
  }

  const target = parseAllowedUpstreamMediaUrl(rawUrl);
  if (!target) {
    return Response.json(
      { error: { message: "This media URL is not allowed." } },
      { status: 403 }
    );
  }

  const upstream = await fetch(target.toString(), {
    cache: "no-store",
    redirect: "follow",
  });

  if (!upstream.ok) {
    return new Response(null, { status: upstream.status });
  }

  const lengthHeader = upstream.headers.get("content-length");
  if (lengthHeader) {
    const length = Number(lengthHeader);
    if (Number.isFinite(length) && length > MAX_PROXY_BYTES) {
      return Response.json(
        { error: { message: "Media file is too large to preview." } },
        { status: 413 }
      );
    }
  }

  const contentType =
    upstream.headers.get("content-type") ?? "application/octet-stream";

  return new Response(upstream.body, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "private, max-age=300",
    },
  });
}