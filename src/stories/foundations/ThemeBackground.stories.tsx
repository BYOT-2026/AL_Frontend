import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";

import {
  LIGHT_SPOTLIGHT_BG,
  ThemeBackground,
} from "@/components/branding/theme-background";

import { Guideline, Section, ThemePanel } from "./_helpers";

function ThemeBackgroundDemo() {
  return (
    <div className="flex flex-col gap-10">
      <Section
        title="Theme Background"
        description="Dark: LightRays tinted with #ffd39a. Light: Brand Identity spotlight (light-bg-spotlight.png)."
      >
        <Guideline>
          Pass <code>background=&#123;&lt;ThemeBackground /&gt;&#125;</code>{" "}
          into <code>AppShell</code>, or place it as an absolute layer behind
          page content. Do not hardcode ray hex values in call sites.
        </Guideline>
      </Section>

      <Section title="Dark · LightRays">
        <ThemePanel mode="dark">
          <div className="relative h-56 overflow-hidden rounded-lg bg-black">
            <ThemeBackground forceTheme="dark" />
            <div className="relative z-10 flex h-full items-end p-4">
              <p className="rounded bg-black/50 px-2 py-1 font-mono text-[11px] text-white">
                #ffd39a · top-left · tilt -32
              </p>
            </div>
          </div>
        </ThemePanel>
      </Section>

      <Section title="Light · Brand Identity spotlight">
        <ThemePanel mode="light">
          <div className="relative h-56 overflow-hidden rounded-lg border">
            <ThemeBackground forceTheme="light" className="absolute inset-0" />
            <div className="relative z-10 flex h-full items-end p-4">
              <p className="rounded bg-black/50 px-2 py-1 font-mono text-[11px] text-white">
                {LIGHT_SPOTLIGHT_BG}
              </p>
            </div>
          </div>
        </ThemePanel>
      </Section>
    </div>
  );
}

const meta = {
  title: "Foundations/Branding/Theme Background",
  parameters: { layout: "fullscreen" },
  render: () => <ThemeBackgroundDemo />,
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText(/#ffd39a · top-left · tilt -32/i)
    ).toBeInTheDocument();
    await expect(
      canvas.getByText(/light-bg-spotlight\.png/i)
    ).toBeInTheDocument();
  },
};
