import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const meta = { title: "Composites/FormField" } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <FormField
      label="Customer name"
      htmlFor="customer"
      description="Legal billing name"
      required
    >
      <Input id="customer" />
    </FormField>
  ),
};

export const WithError: Story = {
  name: "Error",
  render: () => (
    <FormField label="Email" htmlFor="email" error="Enter a valid email">
      <Input id="email" aria-invalid defaultValue="bad@" />
    </FormField>
  ),
};

export const TextareaField: Story = {
  render: () => (
    <FormField
      label="Remarks"
      htmlFor="remarks"
      description="Shown on the document"
    >
      <Textarea id="remarks" rows={4} />
    </FormField>
  ),
};
