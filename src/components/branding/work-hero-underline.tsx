"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

type WorkHeroUnderlineProps = {
  className?: string;
};

/** Stroke underline under the login hero heading, matching the reference entry screen. */
export function WorkHeroUnderline({ className }: WorkHeroUnderlineProps) {
  const uid = React.useId().replace(/:/g, "");
  const gradientId = `login-hero-underline-${uid}`;

  return (
    <>
      <svg
        viewBox="0 0 260 16"
        fill="none"
        className={cn(
          "mt-1.5 h-3.5 w-56 text-amber-600/90 dark:hidden",
          className
        )}
        aria-hidden="true"
      >
        <path
          d="M3 12C68 3 175 2 257 9"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </svg>
      <svg
        viewBox="0 0 260 16"
        fill="none"
        className={cn(
          "mt-1.5 hidden h-3.5 w-56 opacity-85 dark:block",
          className
        )}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--login-hero-underline-gold-0)" />
            <stop
              offset="32%"
              stopColor="var(--login-hero-underline-gold-32)"
            />
            <stop
              offset="50%"
              stopColor="var(--login-hero-underline-gold-50)"
            />
            <stop
              offset="70%"
              stopColor="var(--login-hero-underline-gold-70)"
            />
            <stop
              offset="100%"
              stopColor="var(--login-hero-underline-gold-100)"
            />
          </linearGradient>
        </defs>
        <path
          d="M3 12C68 3 175 2 257 9"
          stroke={`url(#${gradientId})`}
          strokeWidth="5"
          strokeLinecap="round"
        />
      </svg>
    </>
  );
}
