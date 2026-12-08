import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import LightRays from "@/components/branding/light-rays";

import { Guideline, Section, ThemePanel } from "./_helpers";

function BrandIdentityDemo() {
  return (
    <div className="flex flex-col gap-10">
      <Section
        title="Brand Identity"
        description="Approved Arkah Lighting assets and text wordmark. Runtime shell uses the text wordmark for V8 parity (D4)."
      >
        <Guideline>
          Paths: <code>/branding/*</code>, background{" "}
          <code>/backgrounds/light-bg-spotlight.png</code>, LightRays for dark
          ambient treatment. Do not invent replacement logos.
        </Guideline>
      </Section>

      <Section title="Text wordmark (production shell)">
        <p className="text-2xl font-bold tracking-tight drop-shadow-[0_2px_8px_rgba(99,102,241,0.12)] dark:drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
          Arkah Lighting
        </p>
        <p className="text-muted-foreground mt-2 font-mono text-[11px]">
          Spec: text-2xl font-bold · V8 dashboard/layout.tsx
        </p>
      </Section>

      <Section title="Logo asset">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[{ src: "/branding/arkah-logo.png", label: "arkah-logo.png" }].map(
            (asset) => (
              <figure
                key={asset.src}
                className="border-border/60 bg-card/40 flex flex-col gap-2 rounded-lg border p-3"
              >
                <div className="relative flex h-28 items-center justify-center overflow-hidden rounded-md bg-black/5 dark:bg-white/5">
                  {/* Native img avoids next/image script injection in Storybook iframe */}
                  {/* eslint-disable-next-line @next/next/no-img-element -- Storybook iframe cannot host next/image runtime scripts */}
                  <img
                    src={asset.src}
                    alt={asset.label}
                    width={220}
                    height={100}
                    className="max-h-24 w-auto object-contain"
                  />
                </div>
                <figcaption className="font-mono text-[11px]">
                  {asset.label}
                </figcaption>
              </figure>
            )
          )}
        </div>
      </Section>

      <Section title="Theme-aware backgrounds">
        <div className="grid gap-4 lg:grid-cols-2">
          <ThemePanel mode="light">
            <div
              className="relative h-40 overflow-hidden rounded-lg bg-cover bg-center"
              style={{
                backgroundImage: "url('/backgrounds/light-bg-spotlight.png')",
              }}
            >
              <span className="absolute bottom-2 left-2 rounded bg-black/50 px-2 py-0.5 font-mono text-[10px] text-white">
                light-bg-spotlight.png
              </span>
            </div>
          </ThemePanel>
          <ThemePanel mode="dark">
            <div className="relative h-40 overflow-hidden rounded-lg bg-black">
              <LightRays
                raysOrigin="top-left"
                raysColor="#FFD39A"
                raysSpeed={1}
                lightSpread={1}
                rayLength={3}
                followMouse={false}
              />
              <span className="absolute bottom-2 left-2 z-10 rounded bg-black/50 px-2 py-0.5 font-mono text-[10px] text-white">
                LightRays · --brand-ray-color
              </span>
            </div>
          </ThemePanel>
        </div>
      </Section>
    </div>
  );
}

const meta = {
  title: "Foundations/Branding/Brand Identity",
  parameters: { layout: "fullscreen" },
  render: () => <BrandIdentityDemo />,
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
