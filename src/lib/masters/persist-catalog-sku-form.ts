import {
  uploadCatalogSkuImageIfNeeded,
  type CatalogSkuImageTarget,
} from "@/lib/masters/catalog-sku-image-upload";
import type { CatalogSkuFormValues } from "@/lib/masters/catalog-sku-form.schema";

/** POST multipart image when the user picked a new file in the catalog form. */
export async function persistCatalogSkuFormImage(
  target: CatalogSkuImageTarget,
  values: Pick<CatalogSkuFormValues, "imageFile">
): Promise<void> {
  await uploadCatalogSkuImageIfNeeded(target, values.imageFile ?? null);
}