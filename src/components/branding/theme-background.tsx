"use client";

import * as React from "react";

import LightRays from "@/components/branding/light-rays";
import { cn } from "@/lib/utils";

/**
 * Canonical LightRays tint — keep in sync with `tokens.css` `--brand-ray-color`.
 * Passed as a concrete hex so WebGL parseColor never depends on CSS var timing.
 */
export const BRAND_RAY_COLOR = "#ffd39a";

/** Brand Identity light atmosphere — Foundations/Branding/Brand Identity. */
export const LIGHT_SPOTLIGHT_BG = "/backgrounds/light-bg-spotlight.png";

function subscribeToDarkClass(onStoreChange: () => void) {
  const root = document.documentElement;
  const observer = new MutationObserver(onStoreChange);
  observer.observe(root, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}

function getIsDarkTheme() {
  return document.documentElement.classList.contains("dark");
}

function useHasMounted() {
  return React.useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
}

/**
 * Observe the `dark` class on `<html>` so this works with next-themes and the
 * Storybook theme toolbar (both toggle the class).
 */
function useIsDarkTheme(forceTheme?: "light" | "dark") {
  const observed = React.useSyncExternalStore(
    subscribeToDarkClass,
    getIsDarkTheme,
    // Match first client paint before theme class is known — no rays in SSR HTML.
    () => false
  );
  if (forceTheme === "dark") return true;
  if (forceTheme === "light") return false;
  return observed;
}

function usePrefersReducedMotion() {
  return React.useSyncExternalStore(
    (onStoreChange) => {
      const media = window.matchMedia("(prefers-reduced-motion: reduce)");
      media.addEventListener("change", onStoreChange);
      return () => media.removeEventListener("change", onStoreChange);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );
}

export type ThemeBackgroundProps = {
  className?: string;
  /**
   * Force a theme for demos (e.g. Brand Identity ThemePanel).
   * When omitted, follows the document `dark` class.
   */
  forceTheme?: "light" | "dark";
};

/**
 * Theme-aware page atmosphere.
 * Dark: LightRays tinted with `--brand-ray-color`.
 * Light: Brand Identity spotlight (`/backgrounds/light-bg-spotlight.png`).
 * Layers crossfade on theme change (unless reduced motion).
 */
export function ThemeBackground({
  className,
  forceTheme,
}: ThemeBackgroundProps) {
  const mounted = useHasMounted();
  const isDark = useIsDarkTheme(forceTheme);
  const reduceMotion = usePrefersReducedMotion();
  const fadeClass = reduceMotion
    ? ""
    : "transition-opacity duration-[var(--duration-slow)] ease-[var(--easing-standard)]";

  // Client-only: avoids SSR/client theme mismatches (next-themes + localStorage).
  if (!mounted) return null;

  return (
    <div
      className={cn(
        "pointer-events-none fixed inset-0 z-0 overflow-hidden",
        className
      )}
      aria-hidden
    >
      <div
        className={cn(
          "absolute inset-0 bg-cover bg-center bg-no-repeat",
          fadeClass,
          isDark ? "opacity-0" : "opacity-100"
        )}
        style={{ backgroundImage: `url('${LIGHT_SPOTLIGHT_BG}')` }}
      />
      <div
        className={cn(
          "absolute inset-0",
          fadeClass,
          isDark ? "opacity-100" : "opacity-0"
        )}
      >
        <LightRays
          raysOrigin="top-left"
          raysColor={BRAND_RAY_COLOR}
          tilt={-32}
          raysSpeed={reduceMotion || !isDark ? 0 : 1}
          lightSpread={1}
          rayDensity={1.3}
          raySharpness={0.35}
          intensity={0.7}
          glow={0.9}
          haze={0.45}
          saturation={1}
          intro
          followMouse={false}
          mouseInfluence={0.1}
          cursorShadow={false}
          clickPulse={false}
          pulsating={false}
          atmosphere={0}
          noiseAmount={0}
          distortion={0}
          rayLength={2.6}
          fadeDistance={1.5}
          className="h-full w-full"
        />
      </div>
    </div>
  );
}
