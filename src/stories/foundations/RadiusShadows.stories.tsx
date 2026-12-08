import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Guideline, Section, TokenRow } from "./_helpers";

function BorderRadiusDemo() {
  const radii = [
    { name: "--radius-sm", cls: "rounded-sm", note: "0.6 × base" },
    { name: "--radius-md", cls: "rounded-md", note: "0.8 × base" },
    {
      name: "--radius / --radius-lg",
      cls: "rounded-lg",
      note: "0.625rem base",
    },
    { name: "--radius-xl", cls: "rounded-xl", note: "1.4 × base" },
    { name: "--radius-2xl", cls: "rounded-2xl", note: "1.8 × base" },
    { name: "Badge pill", cls: "rounded-4xl", note: "V8 badge rounded-4xl" },
  ];

  return (
    <div className="flex flex-col gap-6">
      <Section
        title="Border Radius"
        description="Base --radius: 0.625rem from V8. Derived steps via @theme inline."
      >
        <Guideline>
          Buttons/inputs use rounded-lg. Badges use rounded-4xl / full pill
          treatment.
        </Guideline>
      </Section>
      {radii.map((r) => (
        <TokenRow
          key={r.name}
          name={r.name}
          value={r.note}
          usage={r.cls}
          source="globals.css @theme / V8 components"
          preview={
            <div
              className={`border-border bg-primary/20 size-12 border ${r.cls}`}
            />
          }
        />
      ))}
    </div>
  );
}

const meta = {
  title: "Foundations/Dimensions/Border Radius",
  component: BorderRadiusDemo,
} satisfies Meta<typeof BorderRadiusDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
