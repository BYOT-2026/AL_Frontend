"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

type WorkHeroUnderlineProps = {
  className?: string;
};

/** Tapered gold arc under the login hero word “Work” (brand reference). */
export function WorkHeroUnderline({ className }: WorkHeroUnderlineProps) {
  const uid = React.useId().replace(/:/g, "");
  const gradientId = `work-hero-underline-${uid}`;

  return (
    <svg
      className={cn(
        "pointer-events-none absolute -bottom-[0.06em] left-1/2 aspect-[100/5.5] h-auto w-[108%] max-w-none -translate-x-1/2 overflow-visible",
        className
      )}
      viewBox="0 3.2 100 5.6"
      preserveAspectRatio="xMidYMax meet"
      fill="none"
      aria-hidden
    >
      <defs>
        <linearGradient
          id={gradientId}
          x1="0"
          y1="0"
          x2="100"
          y2="0"
          gradientUnits="userSpaceOnUse"
        >
          <stop
            offset="0%"
            stopColor="var(--work-hero-underline-color)"
            stopOpacity="0"
          />
          <stop
            offset="22%"
            stopColor="var(--work-hero-underline-color)"
            stopOpacity="0.55"
          />
          <stop
            offset="50%"
            stopColor="var(--work-hero-underline-color)"
            stopOpacity="1"
          />
          <stop
            offset="78%"
            stopColor="var(--work-hero-underline-color)"
            stopOpacity="0.55"
          />
          <stop
            offset="100%"
            stopColor="var(--work-hero-underline-color)"
            stopOpacity="0"
          />
        </linearGradient>
      </defs>
      <path
        fill={`url(#${gradientId})`}
        d="M0 7.2Q50 3.4 100 7.2Q50 8.6 0 7.2Z"
      />
    </svg>
  );
}