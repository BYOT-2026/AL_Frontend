import type { StorybookConfig } from "@storybook/nextjs-vite";
import tailwindcss from "@tailwindcss/vite";
import { mergeConfig } from "vite";

/** Explicit Foundations leaf order (Storybook 11 nested `order` is only 2 levels deep). */
const FOUNDATIONS_TITLE_ORDER = [
  "Foundations/Branding/Brand Identity",
  "Foundations/Branding/Brand Colours",
  "Foundations/Colours/Semantic Colours",
  "Foundations/Colours/Status Colours",
  "Foundations/Typography",
  "Foundations/Dimensions/Spacing",
  "Foundations/Dimensions/Sizing and Density",
  "Foundations/Dimensions/Border Radius",
  "Foundations/Visual Treatments/Shadows",
  "Foundations/Visual Treatments/Surface Treatments",
  "Foundations/Visual Treatments/Iconography",
  "Foundations/Visual Treatments/Motion and Transitions",
  "Foundations/Themes/Light Theme",
  "Foundations/Themes/Dark Theme",
  "Foundations/Themes/Theme Comparison",
] as const;

const CATEGORY_RANK: Record<string, number> = {
  Architecture: 0,
  Foundations: 100,
  Infrastructure: 500,
  Primitives: 600,
  Composites: 700,
  "Data Display": 800,
  "ERP Components": 900,
  Layouts: 1000,
  Screens: 1100,
};

function storyRank(title: string): number {
  const root = title.split("/")[0] ?? "";
  const categoryBase = CATEGORY_RANK[root];
  if (categoryBase === undefined) return 2000;

  if (root === "Foundations") {
    const foundationsIndex = FOUNDATIONS_TITLE_ORDER.indexOf(
      title as (typeof FOUNDATIONS_TITLE_ORDER)[number]
    );
    if (foundationsIndex !== -1) return categoryBase + foundationsIndex;
    return categoryBase + 80;
  }

  return categoryBase;
}

const config: StorybookConfig = {
  stories: ["../src/**/*.mdx", "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"],
  addons: ["@storybook/addon-a11y", "@storybook/addon-docs"],
  framework: "@storybook/nextjs-vite",
  staticDirs: ["../public"],
  // Enable Autodocs prop tables for registry components.
  // Foundations demos remain documentation canvases (no component meta).
  typescript: {
    reactDocgen: "react-docgen-typescript",
  },
  // Storybook 11: sorting lives in main (`storySorts`), not preview `options.storySort`.
  storySorts: [
    (a, b) => {
      const delta = storyRank(a.title) - storyRank(b.title);
      if (delta !== 0) return delta;
      return a.title.localeCompare(b.title);
    },
  ],
  async viteFinal(config) {
    // Next uses @tailwindcss/turbopack; Storybook Vite needs the Vite plugin
    // or Tailwind utilities never generate (blank white canvas).
    return mergeConfig(config, {
      plugins: [tailwindcss()],
    });
  },
};

export default config;
