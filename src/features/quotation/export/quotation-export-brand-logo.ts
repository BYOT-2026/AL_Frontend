/** Canonical logo from Foundations → Brand identity (`arkah-logo.png`). */
export const QUOTATION_EXPORT_BRAND_LOGO_PATH = "/branding/arkah-logo.png";

export async function loadQuotationExportBrandLogo(): Promise<ArrayBuffer | null> {
  try {
    const response = await fetch(QUOTATION_EXPORT_BRAND_LOGO_PATH, {
      credentials: "same-origin",
    });
    if (!response.ok) {
      return null;
    }
    return await response.arrayBuffer();
  } catch {
    return null;
  }
}