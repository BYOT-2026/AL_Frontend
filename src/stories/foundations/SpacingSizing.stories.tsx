import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Guideline, Section, TokenRow } from "./_helpers";

function SpacingDemo() {
  const rows = [
    {
      name: "Header gutter",
      value: "px-6 → sm:px-8 (24px / 32px)",
      usage: "App header horizontal padding",
      source: "dashboard/layout.tsx",
      bar: "w-6",
    },
    {
      name: "Brand cluster gap",
      value: "gap-6 (24px)",
      usage: "Wordmark · divider · title",
      source: "dashboard/layout.tsx",
      bar: "w-6",
    },
    {
      name: "Nav rail width",
      value: "w-16 (64px)",
      usage: "Sidebar rail",
      source: "dashboard/layout.tsx",
      bar: "w-16",
    },
    {
      name: "Table cell padding",
      value: "p-2 / px-2 (8px)",
      usage: "Shared TableCell / TableHead",
      source: "components/ui/table.tsx",
      bar: "w-2",
    },
    {
      name: "Calendar padding",
      value: "p-2 (8px)",
      usage: "Calendar root",
      source: "components/ui/calendar.tsx",
      bar: "w-2",
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <Section
        title="Spacing"
        description="Documented from actual V8 usage — not an invented scale."
      >
        <Guideline>
          Prefer Tailwind spacing that matches these audited values. Feature
          overrides must be called out in Stage 03.
        </Guideline>
      </Section>
      {rows.map((row) => (
        <TokenRow
          key={row.name}
          name={row.name}
          value={row.value}
          usage={row.usage}
          source={row.source}
          preview={
            <div className="bg-primary/30 h-8 w-16 overflow-hidden rounded">
              <div className={`bg-primary h-full ${row.bar}`} />
            </div>
          }
        />
      ))}
    </div>
  );
}

const meta = {
  title: "Foundations/Dimensions/Spacing",
  component: SpacingDemo,
} satisfies Meta<typeof SpacingDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
