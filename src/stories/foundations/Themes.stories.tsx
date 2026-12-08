import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { STATUS_TONE } from "@/lib/status-styles";
import { cn } from "@/lib/utils";

import { ThemePanel } from "./_helpers";

function LightThemeDemo() {
  return (
    <ThemePanel mode="light">
      <div className="flex flex-col gap-3">
        <p className="text-2xl font-bold tracking-tight">Arkah Lighting</p>
        <p className="text-muted-foreground text-sm">
          Light theme semantic surfaces and status tones.
        </p>
        <div className="flex flex-wrap gap-2">
          <span className={cn("text-xs", STATUS_TONE.success)}>success</span>
          <span className={cn("text-xs", STATUS_TONE.partial)}>partial</span>
          <span className={cn("text-xs", STATUS_TONE.danger)}>danger</span>
        </div>
        <div className="surface-search h-8 max-w-xs" />
        <button
          type="button"
          className="bg-primary text-primary-foreground h-8 w-fit rounded-lg px-2.5 text-sm"
        >
          Primary action
        </button>
      </div>
    </ThemePanel>
  );
}

const meta = {
  title: "Foundations/Themes/Light Theme",
  component: LightThemeDemo,
} satisfies Meta<typeof LightThemeDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
