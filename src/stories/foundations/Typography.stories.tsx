import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Guideline, Section } from "./_helpers";

function TypographyDemo() {
  return (
    <div className="flex flex-col gap-8">
      <Section
        title="Typography"
        description="DM Sans (UI) and JetBrains Mono (IDs, codes). Local files only — no Inter."
      >
        <Guideline>
          Variables: <code>--font-dm-sans</code>,{" "}
          <code>--font-jetbrains-mono</code> → Tailwind <code>font-sans</code> /{" "}
          <code>font-mono</code>. Source: V8 layout.tsx + docs/design-system.md
        </Guideline>
      </Section>

      <div className="flex flex-col gap-4">
        <p className="text-2xl font-bold tracking-tight">
          Wordmark / page title · text-2xl font-bold
        </p>
        <p className="text-lg font-medium tracking-tight">
          Section / breadcrumb · text-lg font-medium
        </p>
        <p className="text-base md:text-sm">
          Body / input · text-base → md:text-sm (16px → 14px)
        </p>
        <p className="text-sm">Table / dense UI · text-sm (14px)</p>
        <p className="text-muted-foreground text-xs">
          Helper / caption · text-xs + muted-foreground
        </p>
        <p className="font-mono text-sm">
          Document ID · font-mono · PO-2026-0042
        </p>
        <p className="font-mono text-sm tabular-nums">
          Quantity / currency · tabular-nums · 1,250.00
        </p>
      </div>

      <Section title="Weights (JetBrains Mono files)">
        <div className="flex flex-col gap-1 font-mono text-sm">
          <span className="font-normal">400 Regular</span>
          <span className="font-medium">500 Medium</span>
          <span className="font-semibold">600 Semibold</span>
          <span className="font-bold">700 Bold</span>
        </div>
      </Section>
    </div>
  );
}

const meta = {
  title: "Foundations/Typography",
  parameters: { layout: "fullscreen" },
  render: () => <TypographyDemo />,
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
