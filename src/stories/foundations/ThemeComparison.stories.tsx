import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { STATUS_TONE } from "@/lib/status-styles";
import { cn } from "@/lib/utils";

import { Guideline, Section, ThemePanel } from "./_helpers";

function Panel({ label }: { label: string }) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-2xl font-bold tracking-tight">
        Arkah Lighting · {label}
      </p>
      <p className="text-muted-foreground text-sm">
        Shared production tokens and surfaces.
      </p>
      <div className="flex flex-wrap gap-2">
        <span className={cn("text-xs", STATUS_TONE.success)}>success</span>
        <span className={cn("text-xs", STATUS_TONE.partial)}>partial</span>
        <span className={cn("text-xs", STATUS_TONE.danger)}>danger</span>
      </div>
      <div className="surface-search h-8 max-w-xs" />
    </div>
  );
}

function ThemeComparisonDemo() {
  return (
    <div className="flex flex-col gap-6">
      <Section
        title="Theme Comparison"
        description="Side-by-side light and dark using the same CSS tokens."
      >
        <Guideline>
          Storybook toggles theme via the toolbar (class on{" "}
          <code>documentElement</code>). Persistence is verified in the Next.js
          app with <code>next-themes</code> (<code>pnpm dev</code>).
        </Guideline>
      </Section>
      <div className="grid gap-4 lg:grid-cols-2">
        <ThemePanel mode="light">
          <Panel label="Light" />
        </ThemePanel>
        <ThemePanel mode="dark">
          <Panel label="Dark" />
        </ThemePanel>
      </div>
    </div>
  );
}

const meta = {
  title: "Foundations/Themes/Theme Comparison",
  parameters: { layout: "fullscreen" },
  render: () => <ThemeComparisonDemo />,
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
