import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Guideline, Section, TokenRow } from "./_helpers";

function ShadowsDemo() {
  return (
    <div className="flex flex-col gap-6">
      <Section
        title="Shadows"
        description="V8 frost shadows from styles/tokens.css."
      >
        <Guideline>
          Used by frosted cards, search shells, and wordmark drop shadows.
        </Guideline>
      </Section>
      <TokenRow
        name="--shadow-frost-card"
        value="0 8px 30px rgba(15,23,42,0.08) + inset highlight"
        usage="Light frosted cards / dialogs"
        source="styles/tokens.css · V8 globals.css"
        preview={
          <div
            className="bg-card size-12 rounded-md"
            style={{ boxShadow: "var(--shadow-frost-card)" }}
          />
        }
      />
      <TokenRow
        name="--shadow-frost-search"
        value="0 8px 30px rgba(15,23,42,0.06) + inset highlight"
        usage="Legacy search frost reference (canonical shell uses inset-only on ListSearch)"
        source="styles/tokens.css"
        preview={
          <div
            className="bg-background/35 size-12 rounded-md border"
            style={{ boxShadow: "var(--shadow-frost-search)" }}
          />
        }
      />
      <TokenRow
        name="--shadow-frost-inset-dark"
        value="inset 0 1px 1px rgba(255,255,255,0.06)"
        usage="Dark search / frost inset"
        source="styles/tokens.css"
        preview={
          <div
            className="size-12 rounded-md bg-white/10"
            style={{ boxShadow: "var(--shadow-frost-inset-dark)" }}
          />
        }
      />
    </div>
  );
}

const meta = {
  title: "Foundations/Visual Treatments/Shadows",
  component: ShadowsDemo,
} satisfies Meta<typeof ShadowsDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
