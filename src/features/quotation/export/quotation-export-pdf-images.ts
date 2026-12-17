export type QuotationExportImageAsset = {
  dataUrl: string;
  format: "PNG" | "JPEG";
  buffer: ArrayBuffer;
  extension: "png" | "jpeg";
};

/** @deprecated Use {@link QuotationExportImageAsset} */
export type QuotationExportPdfImage = QuotationExportImageAsset;

function imageFormatFromMime(mime: string): "PNG" | "JPEG" | null {
  const type = mime.toLowerCase();
  if (type.includes("png")) return "PNG";
  if (type.includes("jpeg") || type.includes("jpg")) return "JPEG";
  return null;
}

function imageFormatFromUrl(url: string): "PNG" | "JPEG" | null {
  const path = url.split("?")[0]?.toLowerCase() ?? "";
  if (path.endsWith(".png")) return "PNG";
  if (path.endsWith(".jpg") || path.endsWith(".jpeg")) return "JPEG";
  return null;
}

function imageFormatFromBytes(buffer: ArrayBuffer): "PNG" | "JPEG" | null {
  const bytes = new Uint8Array(buffer);
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return "PNG";
  }
  if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xd8) {
    return "JPEG";
  }
  return null;
}

function toAsset(
  buffer: ArrayBuffer,
  format: "PNG" | "JPEG",
  dataUrl: string
): QuotationExportImageAsset {
  return {
    dataUrl,
    format,
    buffer,
    extension: format === "PNG" ? "png" : "jpeg",
  };
}

async function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Could not read image"));
    };
    reader.onerror = () =>
      reject(reader.error ?? new Error("Could not read image"));
    reader.readAsDataURL(blob);
  });
}

function resolveImageFormat(
  url: string,
  mime: string,
  buffer: ArrayBuffer
): "PNG" | "JPEG" | null {
  return (
    imageFormatFromMime(mime) ??
    imageFormatFromUrl(url) ??
    imageFormatFromBytes(buffer)
  );
}

export async function loadQuotationExportImageAsset(
  url: string
): Promise<QuotationExportImageAsset | null> {
  try {
    const response = await fetch(url, { credentials: "include" });
    if (!response.ok) return null;
    const buffer = await response.arrayBuffer();
    const format = resolveImageFormat(
      url,
      response.headers.get("content-type") ?? "",
      buffer
    );
    if (!format) return null;
    const blob = new Blob([buffer], {
      type: format === "PNG" ? "image/png" : "image/jpeg",
    });
    const dataUrl = await blobToDataUrl(blob);
    return toAsset(buffer, format, dataUrl);
  } catch {
    return loadQuotationExportImageAssetViaImageElement(url);
  }
}

/** @deprecated Use {@link loadQuotationExportImageAsset} */
export const loadQuotationExportPdfImage = loadQuotationExportImageAsset;

async function loadQuotationExportImageAssetViaImageElement(
  url: string
): Promise<QuotationExportImageAsset | null> {
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("Image load failed"));
      img.src = url;
    });

    const width = image.naturalWidth;
    const height = image.naturalHeight;
    if (!width || !height) return null;

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.drawImage(image, 0, 0);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/png")
    );
    if (!blob) return null;
    const buffer = await blob.arrayBuffer();
    const dataUrl = canvas.toDataURL("image/png");
    return toAsset(buffer, "PNG", dataUrl);
  } catch {
    return null;
  }
}

export async function loadQuotationExportImageAssetMap(
  urls: readonly (string | null | undefined)[]
): Promise<Map<string, QuotationExportImageAsset>> {
  const unique = [
    ...new Set(urls.map((url) => url?.trim()).filter(Boolean) as string[]),
  ];
  const entries = await Promise.all(
    unique.map(async (url) => {
      const image = await loadQuotationExportImageAsset(url);
      return image ? ([url, image] as const) : null;
    })
  );
  return new Map(
    entries.filter(
      (entry): entry is [string, QuotationExportImageAsset] => entry !== null
    )
  );
}

/** @deprecated Use {@link loadQuotationExportImageAssetMap} */
export const loadQuotationExportPdfImageMap = loadQuotationExportImageAssetMap;