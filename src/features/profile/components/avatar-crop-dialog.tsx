"use client";

import {
  ImageCropDialog,
  type ImageCropDialogProps,
} from "@/components/shared/image-crop-dialog";

export type AvatarCropDialogProps = Omit<
  ImageCropDialogProps,
  "title" | "description" | "cropShape"
>;

/**
 * Profile photo crop — circle mask, same output size as catalog SKU images.
 */
export function AvatarCropDialog({
  open,
  imageSrc,
  onOpenChange,
  onCropped,
}: AvatarCropDialogProps) {
  return (
    <ImageCropDialog
      open={open}
      imageSrc={imageSrc}
      onOpenChange={onOpenChange}
      onCropped={onCropped}
      title="Adjust photo"
      description="Drag to centre the image, zoom to fit the circle, then apply."
      cropShape="circle"
    />
  );
}