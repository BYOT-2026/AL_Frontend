"use client";

import * as React from "react";
import { Minus, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { modalDialogContentClassName } from "@/components/shared/glass-iam-dialog-layout";
import { cn } from "@/lib/utils";

export const IMAGE_CROP_VIEWPORT_PX = 280;
export const IMAGE_CROP_OUTPUT_PX = 320;

export type ImageCropShape = "circle" | "square";

export type ImageCropDialogProps = {
  open: boolean;
  imageSrc: string | null;
  onOpenChange: (open: boolean) => void;
  onCropped: (blob: Blob) => void | Promise<void>;
  title: string;
  description: string;
  cropShape: ImageCropShape;
  viewportSize?: number;
  outputSize?: number;
};

type DragState = {
  pointerId: number;
  startX: number;
  startY: number;
  originX: number;
  originY: number;
};

export function ImageCropDialog({
  open,
  imageSrc,
  onOpenChange,
  onCropped,
  title,
  description,
  cropShape,
  viewportSize = IMAGE_CROP_VIEWPORT_PX,
  outputSize = IMAGE_CROP_OUTPUT_PX,
}: ImageCropDialogProps) {
  const [offset, setOffset] = React.useState({ x: 0, y: 0 });
  const [zoom, setZoom] = React.useState(1);
  const [natural, setNatural] = React.useState({ w: 0, h: 0 });
  const [applying, setApplying] = React.useState(false);
  const dragRef = React.useRef<DragState | null>(null);

  React.useEffect(() => {
    if (!open) return;
    setOffset({ x: 0, y: 0 });
    setZoom(1);
  }, [open, imageSrc]);

  const baseScale = React.useMemo(() => {
    if (!natural.w || !natural.h) return 1;
    return Math.max(viewportSize / natural.w, viewportSize / natural.h);
  }, [natural, viewportSize]);

  const displayScale = baseScale * zoom;

  const onImageLoad = (event: React.SyntheticEvent<HTMLImageElement>) => {
    const img = event.currentTarget;
    setNatural({ w: img.naturalWidth, h: img.naturalHeight });
  };

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: offset.x,
      originY: offset.y,
    };
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    setOffset({
      x: drag.originX + (event.clientX - drag.startX),
      y: drag.originY + (event.clientY - drag.startY),
    });
  };

  const onPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current?.pointerId === event.pointerId) {
      dragRef.current = null;
    }
  };

  const applyCrop = async () => {
    if (!imageSrc) return;
    setApplying(true);
    try {
      const image = await loadImage(imageSrc);
      const naturalWidth = natural.w || image.naturalWidth;
      const naturalHeight = natural.h || image.naturalHeight;
      if (!naturalWidth || !naturalHeight) return;
      const canvas = document.createElement("canvas");
      canvas.width = outputSize;
      canvas.height = outputSize;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.clearRect(0, 0, outputSize, outputSize);

      if (cropShape === "circle") {
        ctx.beginPath();
        ctx.arc(outputSize / 2, outputSize / 2, outputSize / 2, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();
      }

      const scale =
        Math.max(viewportSize / naturalWidth, viewportSize / naturalHeight) *
        zoom *
        (outputSize / viewportSize);
      const drawW = naturalWidth * scale;
      const drawH = naturalHeight * scale;
      const dx =
        outputSize / 2 - drawW / 2 + offset.x * (outputSize / viewportSize);
      const dy =
        outputSize / 2 - drawH / 2 + offset.y * (outputSize / viewportSize);

      ctx.drawImage(image, dx, dy, drawW, drawH);

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/png")
      );
      if (blob) await onCropped(blob);
      onOpenChange(false);
    } finally {
      setApplying(false);
    }
  };

  const previewRadiusClass =
    cropShape === "circle" ? "rounded-full" : "rounded-lg";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        nested
        className={modalDialogContentClassName("sm:max-w-md")}
        showCloseButton
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center gap-4 py-2">
          <div
            role="presentation"
            className={cn(
              "border-border/60 relative touch-none overflow-hidden border bg-black/40",
              "cursor-grab active:cursor-grabbing",
              previewRadiusClass
            )}
            style={{ width: viewportSize, height: viewportSize }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          >
            {imageSrc ? (
              // eslint-disable-next-line @next/next/no-img-element -- crop preview needs raw img metrics
              <img
                src={imageSrc}
                alt=""
                draggable={false}
                onLoad={onImageLoad}
                className="pointer-events-none absolute left-1/2 top-1/2 max-w-none select-none"
                style={{
                  width: natural.w ? natural.w * displayScale : "auto",
                  height: natural.h ? natural.h * displayScale : "auto",
                  transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))`,
                }}
              />
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              aria-label="Zoom out"
              disabled={zoom <= 1}
              onClick={() => setZoom((value) => Math.max(1, value - 0.15))}
            >
              <Minus className="size-4" aria-hidden />
            </Button>
            <span className="text-muted-foreground w-14 text-center text-xs tabular-nums">
              {Math.round(zoom * 100)}%
            </span>
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              aria-label="Zoom in"
              disabled={zoom >= 3}
              onClick={() => setZoom((value) => Math.min(3, value + 0.15))}
            >
              <Plus className="size-4" aria-hidden />
            </Button>
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={applying}
          >
            Back
          </Button>
          <Button
            type="button"
            variant="saveSubmit"
            onClick={() => void applyCrop()}
            disabled={!imageSrc || applying || !natural.w}
          >
            {applying ? "Applying…" : "Apply"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Failed to load image"));
    image.src = src;
  });
}