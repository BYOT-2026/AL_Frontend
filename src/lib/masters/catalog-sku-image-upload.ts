import { createAppApiClient } from "@/lib/api/client";
import {
  ITEM_ENDPOINTS,
  TEMP_ITEM_ENDPOINTS,
} from "@/lib/masters/master-api-routes";

export type CatalogSkuImageTarget =
  | { kind: "item"; id: string }
  | { kind: "temp"; id: string };

function imageUploadPath(target: CatalogSkuImageTarget): string {
  const base =
    target.kind === "item"
      ? ITEM_ENDPOINTS.byId(target.id)
      : TEMP_ITEM_ENDPOINTS.byId(target.id);
  return `${base}/image`;
}

export async function uploadCatalogSkuImage(
  target: CatalogSkuImageTarget,
  file: File
): Promise<void> {
  const form = new FormData();
  form.append("file", file);
  const api = createAppApiClient();
  await api.post(imageUploadPath(target), form);
}

export async function uploadCatalogSkuImageIfNeeded(
  target: CatalogSkuImageTarget,
  imageFile: File | null | undefined
): Promise<void> {
  if (imageFile) {
    await uploadCatalogSkuImage(target, imageFile);
  }
}