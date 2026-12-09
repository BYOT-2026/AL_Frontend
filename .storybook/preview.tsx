import type { Preview } from "@storybook/nextjs-vite";
import React from "react";

import { TooltipProvider } from "../src/components/ui/tooltip";
import "../src/app/globals.css";

/**
 * Storybook theme chrome — class toggle only.
 * Avoid next-themes ThemeProvider here: it injects a <script> that React 19
 * rejects in the Storybook iframe ("Encountered a script tag while rendering").
 * The Next.js app still uses next-themes for persistence.
 */
function ThemeToolbar({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = React.useState<"light" | "dark">("dark");
  const isFirstThemePaint = React.useRef(true);

  React.useLayoutEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      root.classList.toggle("dark", theme === "dark");
      root.style.colorScheme = theme;
    };
    if (isFirstThemePaint.current) {
      isFirstThemePaint.current = false;
      apply();
      return;
    }
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (
      !reduceMotion &&
      typeof document.startViewTransition === "function"
    ) {
      document.startViewTransition(apply);
      return;
    }
    apply();
  }, [theme]);

  return (
    <div className="bg-background text-foreground min-h-dvh font-sans">
      <div className="border-border/60 flex items-center gap-2 border-b px-4 py-2">
        <span className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
          Theme
        </span>
        <button
          type="button"
          className="border-border bg-card hover:bg-muted h-7 rounded-md border px-2 text-xs"
          onClick={() => setTheme("light")}
          aria-pressed={theme === "light"}
        >
          Light
        </button>
        <button
          type="button"
          className="border-border bg-card hover:bg-muted h-7 rounded-md border px-2 text-xs"
          onClick={() => setTheme("dark")}
          aria-pressed={theme === "dark"}
        >
          Dark
        </button>
        <span className="text-muted-foreground ml-auto font-mono text-[11px]">
          resolved: {theme}
        </span>
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    layout: "fullscreen",
    backgrounds: { disable: true },
    // Default: track violations without failing CI for unverified stories.
    // Verified stories opt into `parameters.a11y.test = "error"`.
    a11y: {
      test: "todo",
      options: {
        runOnly: {
          type: "tag",
          values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"],
        },
      },
    },
  },
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <TooltipProvider>
        <ThemeToolbar>
          <Story />
        </ThemeToolbar>
      </TooltipProvider>
    ),
  ],
};

export default preview;
