import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Guideline, Section, Swatch, ThemePanel } from "./_helpers";

function BrandColoursDemo() {
  return (
    <div className="flex flex-col gap-8">
      <Section
        title="Brand Colours"
        description="Primary brand signal in light mode is blue-violet OKLCH primary; dark mode inverts primary to near-white (V8)."
      >
        <Guideline>
          Prefer semantic utilities (<code>bg-primary</code>,{" "}
          <code>text-foreground</code>). Never hardcode competing brand
          palettes.
        </Guideline>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <ThemePanel mode="light">
            <div className="flex gap-3">
              <Swatch className="bg-primary" label="primary light" />
              <Swatch className="bg-secondary" label="secondary light" />
              <Swatch className="bg-ring" label="ring / warm accent" />
            </div>
          </ThemePanel>
          <ThemePanel mode="dark">
            <div className="flex gap-3">
              <Swatch className="bg-primary" label="primary dark" />
              <Swatch className="bg-secondary" label="secondary dark" />
              <Swatch className="bg-ring" label="ring dark" />
            </div>
          </ThemePanel>
        </div>
      </Section>
    </div>
  );
}

const meta = {
  title: "Foundations/Branding/Brand Colours",
  component: BrandColoursDemo,
} satisfies Meta<typeof BrandColoursDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
