"use client";

import { useTheme } from "next-themes";
import * as React from "react";

/**
 * Foundation landing — theme toggle for Stage 02 verification.
 * No application screens, login, or ERP modules.
 */
export default function HomePage() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const mounted = React.useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col justify-center gap-6 px-6 py-16">
      <p className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
        Arkah Lighting
      </p>
      <h1 className="text-foreground text-3xl font-semibold tracking-tight">
        Design system foundation
      </h1>
      <p className="text-muted-foreground max-w-prose text-base">
        Stage 02 delivers centralized tokens, local typography, branding,
        surfaces, and Storybook Foundations. Component Registry is Stage 03.
      </p>

      <div className="border-border/60 flex flex-wrap items-center gap-2 rounded-lg border p-3">
        <span className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
          Theme
        </span>
        <button
          type="button"
          className="border-border hover:bg-muted h-8 rounded-lg border px-2.5 text-sm"
          onClick={() => setTheme("light")}
        >
          Light
        </button>
        <button
          type="button"
          className="border-border hover:bg-muted h-8 rounded-lg border px-2.5 text-sm"
          onClick={() => setTheme("dark")}
        >
          Dark
        </button>
        <span className="text-muted-foreground ml-auto font-mono text-[11px]">
          {mounted ? `${theme} → ${resolvedTheme}` : "…"}
        </span>
      </div>

      <p className="font-mono text-sm tabular-nums">
        Font check · DM Sans body · JetBrains Mono 0123456789
      </p>
    </main>
  );
}
