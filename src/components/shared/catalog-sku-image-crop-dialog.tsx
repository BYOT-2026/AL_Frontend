"use client";

import {
  ImageCropDialog,
  type ImageCropDialogProps,
} from "@/components/shared/image-crop-dialog";

export type CatalogSkuImageCropDialogProps = Omit<
  ImageCropDialogProps,
  "title" | "description" | "cropShape"
>;

/** Square crop for item and mock images — fixed PNG size for exports. */
export function CatalogSkuImageCropDialog(props: CatalogSkuImageCropDialogProps) {
  return (
    <ImageCropDialog
      {...props}
      title="Adjust image"
      description="Drag to centre the image, zoom to fit the frame, then apply."
      cropShape="square"
    />
  );
}