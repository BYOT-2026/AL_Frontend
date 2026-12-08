import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent } from "storybook/test";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const meta = {
  title: "Composites/Accordion",
  component: Accordion,
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Accordion className="w-full max-w-md">
      <AccordionItem value="a">
        <AccordionTrigger>Shipping</AccordionTrigger>
        <AccordionContent>Delivered within 3–5 days.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="b">
        <AccordionTrigger>Returns</AccordionTrigger>
        <AccordionContent>14-day return window.</AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Shipping" }));
    await expect(
      await canvas.findByText("Delivered within 3–5 days.")
    ).toBeInTheDocument();
  },
};

export const LongContent: Story = {
  render: () => (
    <Accordion className="w-full max-w-md">
      <AccordionItem value="policy">
        <AccordionTrigger>Warranty policy</AccordionTrigger>
        <AccordionContent>
          Extended commercial warranties cover drivers and luminaires for
          projects installed by authorised partners. Claims require proof of
          purchase and site photographs.
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
};
