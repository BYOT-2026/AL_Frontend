import type { Metadata } from "next";
import localFont from "next/font/local";

import { AppProviders } from "@/providers/app-providers";
import { ThemeProvider } from "@/providers/theme-provider";
import { cn } from "@/lib/utils";

import "./globals.css";

/**
 * V8 typography — locally hosted DM Sans + JetBrains Mono.
 * Meaningful CSS variables (D3): --font-dm-sans / --font-jetbrains-mono.
 * Tailwind maps --font-sans / --font-mono to these in globals.css.
 */
const dmSans = localFont({
  src: [
    {
      path: "../fonts/dm-sans/DM-Sans.ttf",
      weight: "100 1000",
      style: "normal",
    },
    {
      path: "../fonts/dm-sans/DM-Sans-Italic.ttf",
      weight: "100 1000",
      style: "italic",
    },
  ],
  variable: "--font-dm-sans",
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

const jetbrainsMono = localFont({
  src: [
    {
      path: "../fonts/jetbrains-mono/JetBrainsMono-400.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../fonts/jetbrains-mono/JetBrainsMono-400-Italic.woff2",
      weight: "400",
      style: "italic",
    },
    {
      path: "../fonts/jetbrains-mono/JetBrainsMono-500.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../fonts/jetbrains-mono/JetBrainsMono-600.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "../fonts/jetbrains-mono/JetBrainsMono-700.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-jetbrains-mono",
  display: "swap",
  fallback: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
});

export const metadata: Metadata = {
  title: "Arkah Lighting",
  description: "Arkah Lighting production frontend foundation",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "h-full antialiased",
        dmSans.variable,
        jetbrainsMono.variable
      )}
    >
      <body
        className={cn(
          dmSans.className,
          "bg-background text-foreground flex min-h-full flex-col"
        )}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          storageKey="arkah-ui-theme"
        >
          <AppProviders>{children}</AppProviders>
        </ThemeProvider>
      </body>
    </html>
  );
}
