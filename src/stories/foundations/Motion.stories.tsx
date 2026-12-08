import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Bell } from "lucide-react";

import { Guideline, Section, TokenRow } from "./_helpers";

function MotionDemo() {
  return (
    <div className="flex flex-col gap-6">
      <Section
        title="Motion and Transitions"
        description="Duration tokens and the V8 bell attention animation."
      >
        <Guideline>
          Prefer CSS transitions. Honor reduced motion in Stage 03 interactive
          components where applicable.
        </Guideline>
      </Section>
      <TokenRow
        name="--duration-fast"
        value="150ms"
        usage="Micro interactions"
        source="styles/tokens.css"
        preview={<div className="bg-primary/40 size-8 rounded" />}
      />
      <TokenRow
        name="--duration-normal"
        value="200ms"
        usage="Standard hover/focus transitions"
        source="styles/tokens.css"
        preview={<div className="bg-primary/60 size-8 rounded" />}
      />
      <TokenRow
        name="--duration-slow"
        value="300ms"
        usage="Wider layout transitions (e.g. master dialog width)"
        source="styles/tokens.css · MasterCreateDialog"
        preview={<div className="bg-primary/80 size-8 rounded" />}
      />
      <div className="flex items-center gap-3">
        <Bell className="animate-bell-ring size-5" aria-label="Bell demo" />
        <span className="font-mono text-[11px]">.animate-bell-ring</span>
      </div>
    </div>
  );
}

const meta = {
  title: "Foundations/Visual Treatments/Motion and Transitions",
  component: MotionDemo,
} satisfies Meta<typeof MotionDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
