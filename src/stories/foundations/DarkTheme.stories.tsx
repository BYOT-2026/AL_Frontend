import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { STATUS_TONE } from "@/lib/status-styles";
import { cn } from "@/lib/utils";

import { ThemePanel } from "./_helpers";

function DarkThemeDemo() {
  return (
    <ThemePanel mode="dark">
      <div className="flex flex-col gap-3">
        <p className="text-2xl font-bold tracking-tight">Arkah Lighting</p>
        <p className="text-muted-foreground text-sm">
          Default production theme (enableSystem=false).
        </p>
        <div className="flex flex-wrap gap-2">
          <span className={cn("text-xs", STATUS_TONE.info)}>info</span>
          <span className={cn("text-xs", STATUS_TONE.partial)}>partial</span>
          <span className={cn("text-xs", STATUS_TONE.warning)}>warning</span>
        </div>
        <div className="surface-search h-8 max-w-xs" />
      </div>
    </ThemePanel>
  );
}

const meta = {
  title: "Foundations/Themes/Dark Theme",
  component: DarkThemeDemo,
} satisfies Meta<typeof DarkThemeDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
