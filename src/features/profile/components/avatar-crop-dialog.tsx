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
import { cn } from "@/lib/utils";

const VIEWPORT = 280;
const OUTPUT = 320;

export type AvatarCropDialogProps = {
  open: boolean;
  imageSrc: string | null;
  onOpenChange: (open: boolean) => void;
  onCropped: (blob: Blob) => void | Promise<void>;
};

type DragState = {
  pointerId: number;
  startX: number;
  startY: number;
  originX: number;
  originY: number;
};

/**
 * Circular avatar cropper — Dialog shell from the registry; pan to centre,
 * zoom, then export a circle-cropped PNG. Feature-level (no crop in registry).
 */
export function AvatarCropDialog({
  open,
  imageSrc,
  onOpenChange,
  onCropped,
}: AvatarCropDialogProps) {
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
    return Math.max(VIEWPORT / natural.w, VIEWPORT / natural.h);
  }, [natural]);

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
      canvas.width = OUTPUT;
      canvas.height = OUTPUT;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.clearRect(0, 0, OUTPUT, OUTPUT);
      ctx.beginPath();
      ctx.arc(OUTPUT / 2, OUTPUT / 2, OUTPUT / 2, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();

      const scale =
        Math.max(VIEWPORT / naturalWidth, VIEWPORT / naturalHeight) *
        zoom *
        (OUTPUT / VIEWPORT);
      const drawW = naturalWidth * scale;
      const drawH = naturalHeight * scale;
      const dx =
        OUTPUT / 2 - drawW / 2 + offset.x * (OUTPUT / VIEWPORT);
      const dy =
        OUTPUT / 2 - drawH / 2 + offset.y * (OUTPUT / VIEWPORT);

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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" showCloseButton>
        <DialogHeader>
          <DialogTitle>Adjust photo</DialogTitle>
          <DialogDescription>
            Drag to centre the image, zoom to fit the circle, then apply.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center gap-4 py-2">
          <div
            role="presentation"
            className={cn(
              "border-border/60 relative touch-none overflow-hidden rounded-full border bg-black/40",
              "cursor-grab active:cursor-grabbing"
            )}
            style={{ width: VIEWPORT, height: VIEWPORT }}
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
            Cancel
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
