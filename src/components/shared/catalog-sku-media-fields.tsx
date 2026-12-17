"use client";

import * as React from "react";
import { ImagePlus, Pencil } from "lucide-react";
import type { Control, FieldErrors, UseFormRegister } from "react-hook-form";
import { Controller, useWatch } from "react-hook-form";

import { CatalogSkuImageCropDialog } from "@/components/shared/catalog-sku-image-crop-dialog";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Textarea } from "@/components/ui/textarea";
import {
  CATALOG_SKU_DESCRIPTION_MAX_LENGTH,
  type CatalogSkuFormValues,
} from "@/lib/masters/catalog-sku-form.schema";
import { resolveCatalogSkuImageUrl } from "@/lib/masters/catalog-sku-image-url";
import { cn } from "@/lib/utils";

type CatalogSkuMediaFieldsProps = {
  idPrefix: string;
  register: UseFormRegister<CatalogSkuFormValues>;
  control: Control<CatalogSkuFormValues>;
  errors: FieldErrors<CatalogSkuFormValues>;
  readOnly?: boolean;
};

export function CatalogSkuMediaFields({
  idPrefix,
  register,
  control,
  errors,
  readOnly = false,
}: CatalogSkuMediaFieldsProps) {
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [localPreviewUrl, setLocalPreviewUrl] = React.useState<string | null>(
    null
  );
  const [cropSrc, setCropSrc] = React.useState<string | null>(null);
  const [cropOpen, setCropOpen] = React.useState(false);
  const cropOnChangeRef = React.useRef<
    ((file: File | undefined) => void) | null
  >(null);

  const imageUrlValue = useWatch({ control, name: "imageUrl" }) ?? "";
  const imageFileValue = useWatch({ control, name: "imageFile" });
  const remoteUrl = resolveCatalogSkuImageUrl(imageUrlValue);
  const displayUrl = localPreviewUrl ?? remoteUrl;

  React.useEffect(() => {
    if (imageFileValue) return;
    setLocalPreviewUrl((current) => {
      if (current?.startsWith("blob:")) {
        URL.revokeObjectURL(current);
      }
      return null;
    });
  }, [imageFileValue, imageUrlValue]);

  React.useEffect(() => {
    return () => {
      if (localPreviewUrl?.startsWith("blob:")) {
        URL.revokeObjectURL(localPreviewUrl);
      }
      if (cropSrc?.startsWith("blob:")) {
        URL.revokeObjectURL(cropSrc);
      }
    };
  }, [cropSrc, localPreviewUrl]);

  const handleCropOpenChange = (open: boolean) => {
    setCropOpen(open);
    if (!open && cropSrc?.startsWith("blob:")) {
      URL.revokeObjectURL(cropSrc);
      setCropSrc(null);
    }
    if (!open) {
      cropOnChangeRef.current = null;
    }
  };

  const handleCropped = (blob: Blob) => {
    const file = new File([blob], "product-image.png", {
      type: "image/png",
    });
    cropOnChangeRef.current?.(file);
    if (localPreviewUrl?.startsWith("blob:")) {
      URL.revokeObjectURL(localPreviewUrl);
    }
    setLocalPreviewUrl(URL.createObjectURL(file));
  };

  const descriptionValue = useWatch({ control, name: "description" }) ?? "";
  const descriptionLength = descriptionValue.length;

  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-4 gap-y-4">
      <FormField
        label="Image"
        htmlFor={`${idPrefix}-image-file`}
        error={errors.imageFile?.message as string | undefined}
        className="w-auto min-w-0"
      >
        <div className="w-fit pb-1.5 pr-1.5">
          <div className="relative size-20 shrink-0">
            <div
              className={cn(
                "border-input bg-muted/30 size-full overflow-hidden rounded-lg border",
                !displayUrl && "flex items-center justify-center"
              )}
            >
              {displayUrl ? (
                // eslint-disable-next-line @next/next/no-img-element -- blob and API URLs for local preview
                <img
                  src={displayUrl}
                  alt=""
                  className="size-full object-cover"
                />
              ) : (
                <ImagePlus className="text-muted-foreground size-8" aria-hidden />
              )}
            </div>
            {!readOnly ? (
              <Button
                type="button"
                variant="secondary"
                size="icon-sm"
                aria-label="Choose image"
                className="absolute right-0 bottom-0 z-10 translate-x-1/2 translate-y-1/2 rounded-full border-0 bg-clip-border shadow-sm ring-2 ring-background"
                onClick={() => fileInputRef.current?.click()}
              >
                <Pencil className="size-3.5" aria-hidden />
              </Button>
            ) : null}
          </div>
        </div>
        {!readOnly ? (
          <Controller
            control={control}
            name="imageFile"
            render={({ field }) => (
              <input
                ref={fileInputRef}
                id={`${idPrefix}-image-file`}
                type="file"
                accept="image/*"
                className="sr-only"
                aria-hidden
                tabIndex={-1}
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  if (!file) return;
                  cropOnChangeRef.current = field.onChange;
                  if (cropSrc?.startsWith("blob:")) {
                    URL.revokeObjectURL(cropSrc);
                  }
                  setCropSrc(URL.createObjectURL(file));
                  setCropOpen(true);
                }}
              />
            )}
          />
        ) : null}
        <CatalogSkuImageCropDialog
          open={cropOpen}
          imageSrc={cropSrc}
          onOpenChange={handleCropOpenChange}
          onCropped={handleCropped}
        />
      </FormField>

      <FormField
        label="Description"
        htmlFor={`${idPrefix}-description`}
        error={errors.description?.message}
        description={`${descriptionLength} / ${CATALOG_SKU_DESCRIPTION_MAX_LENGTH}`}
        className="min-w-0"
      >
        <Textarea
          id={`${idPrefix}-description`}
          rows={3}
          maxLength={CATALOG_SKU_DESCRIPTION_MAX_LENGTH}
          readOnly={readOnly}
          className="resize-y"
          {...register("description")}
        />
      </FormField>
    </div>
  );
}