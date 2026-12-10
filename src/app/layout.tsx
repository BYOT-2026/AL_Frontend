import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";

import { StableDocumentTitle } from "@/components/layouts/stable-document-title";
import {
  PWA_DESCRIPTION,
  PWA_NAME,
  PWA_SHORT_NAME,
  PWA_THEME_COLOR,
} from "@/lib/pwa/constants";
import { AppProviders } from "@/providers/app-providers";
import { PwaProvider } from "@/providers/pwa-provider";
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
  applicationName: PWA_NAME,
  /**
   * Fixed tab title. Do not set `metadataBase` here — during soft navigations Next
   * can briefly surface the base URL host (e.g. localhost:3000) in `<title>`.
   */
  title: PWA_NAME,
  description: PWA_DESCRIPTION,
  appleWebApp: {
    capable: true,
    title: PWA_SHORT_NAME,
    statusBarStyle: "black-translucent",
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [{ url: "/brand/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/brand/icon.svg", type: "image/svg+xml" }],
    shortcut: ["/brand/icon.svg"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: PWA_THEME_COLOR },
  ],
  colorScheme: "dark light",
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
      <head>
        <link rel="icon" href="/brand/icon.svg" type="image/svg+xml" />
      </head>
      <body
        className={cn(
          dmSans.className,
          "bg-background text-foreground flex min-h-dvh flex-col"
        )}
      >
        <StableDocumentTitle />
        <PwaProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            enableSystem={false}
            storageKey="arkah-ui-theme"
          >
            <AppProviders>{children}</AppProviders>
          </ThemeProvider>
        </PwaProvider>
      </body>
    </html>
  );
}
