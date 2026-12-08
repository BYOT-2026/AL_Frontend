import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Grid } from "@/components/layouts/page";

const meta = {
  title: "Layouts/Grid",
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: "Responsive card grid (1 / 2 / 3 columns).",
      },
    },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Grid className="max-w-3xl">
      {["A", "B", "C"].map((label) => (
        <div key={label} className="rounded-lg border p-4 text-sm">
          Cell {label}
        </div>
      ))}
    </Grid>
  ),
};

export const Responsive: Story = {
  render: () => (
    <div className="mx-auto w-[360px]">
      <Grid>
        {["A", "B"].map((label) => (
          <div key={label} className="rounded-lg border p-4 text-sm">
            Cell {label}
          </div>
        ))}
      </Grid>
    </div>
  ),
};
