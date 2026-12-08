import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Guideline, Section, ThemePanel } from "./_helpers";

function SurfacesDemo() {
  return (
    <div className="flex flex-col gap-8">
      <Section
        title="Surface Treatments"
        description="Canonical frosted search matches ListSearchInput. .glass-search is a deprecated alias with the same rules (D1)."
      >
        <Guideline>
          Apply frost only where V8 does: cards/dialogs (light), search shells,
          glass tables. Not globally.
        </Guideline>
      </Section>

      <div className="grid gap-4 lg:grid-cols-2">
        <ThemePanel mode="light">
          <div className="flex flex-col gap-3">
            <div
              data-slot="card"
              className="bg-card text-card-foreground rounded-xl border p-4 text-sm"
            >
              Frosted card (data-slot=card)
            </div>
            <div className="surface-search relative h-8 max-w-xs">
              <span className="text-muted-foreground absolute top-1/2 left-3 -translate-y-1/2 text-xs">
                .surface-search
              </span>
            </div>
            <div className="surface-table-glass p-3 text-xs">
              .surface-table-glass
            </div>
          </div>
        </ThemePanel>
        <ThemePanel mode="dark">
          <div className="flex flex-col gap-3">
            <div
              data-slot="card"
              className="bg-card text-card-foreground rounded-xl border p-4 text-sm"
            >
              Card (dark — solid token, no light frost rule)
            </div>
            <div className="surface-search relative h-8 max-w-xs">
              <span className="text-muted-foreground absolute top-1/2 left-3 -translate-y-1/2 text-xs">
                .surface-search
              </span>
            </div>
            <div className="surface-table-glass p-3 text-xs">
              .surface-table-glass
            </div>
          </div>
        </ThemePanel>
      </div>
    </div>
  );
}

const meta = {
  title: "Foundations/Visual Treatments/Surface Treatments",
  component: SurfacesDemo,
} satisfies Meta<typeof SurfacesDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
