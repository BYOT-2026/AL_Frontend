import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Guideline, Section } from "./_helpers";

function SizingDensityDemo() {
  return (
    <div className="flex flex-col gap-6">
      <Section
        title="Sizing and Density"
        description="Shared control heights from V8 primitives. No compact/comfortable variants invented."
      >
        <Guideline>
          Table header h-10 (40px). Input/Button default h-8 (32px). Calendar
          cell --spacing(7) = 28px. See
          docs/design-system/component-dimensions.md for the Stage 03 audit
          table.
        </Guideline>
      </Section>
      <div className="flex flex-wrap items-end gap-4">
        <div className="border-border flex h-6 items-center rounded-md border px-2 text-xs">
          h-6 · xs
        </div>
        <div className="border-border flex h-7 items-center rounded-md border px-2 text-[0.8rem]">
          h-7 · sm
        </div>
        <div className="border-border flex h-8 items-center rounded-lg border px-2.5 text-sm">
          h-8 · default control
        </div>
        <div className="border-border flex h-9 items-center rounded-lg border px-2.5 text-sm">
          h-9 · lg
        </div>
        <div className="border-border flex h-10 items-center rounded-md border px-2 text-sm font-medium">
          h-10 · table head
        </div>
        <div className="border-border flex size-7 items-center justify-center rounded-md border text-[10px]">
          28px cell
        </div>
      </div>
    </div>
  );
}

const meta = {
  title: "Foundations/Dimensions/Sizing and Density",
  component: SizingDensityDemo,
} satisfies Meta<typeof SizingDensityDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
