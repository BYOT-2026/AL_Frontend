import * as React from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent } from "storybook/test";

import { Button } from "@/components/ui/button";
import { CreateRoleDialog } from "@/features/roles/components/create-role-dialog";

const onCreateRole = fn();
const onOpenChange = fn();

function CreateRoleDialogHarness({
  initialOpen = true,
}: {
  initialOpen?: boolean;
}) {
  const [open, setOpen] = React.useState(initialOpen);

  return (
    <div className="dark bg-background text-foreground min-h-dvh p-6">
      <Button type="button" variant="outline" onClick={() => setOpen(true)}>
        Open create role
      </Button>
      <CreateRoleDialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          onOpenChange(next);
        }}
        onCreateRole={onCreateRole}
      />
    </div>
  );
}

const meta = {
  component: CreateRoleDialog,
  parameters: { layout: "fullscreen" },
  args: {
    open: true,
    onOpenChange,
    onCreateRole,
  },
  render: () => <CreateRoleDialogHarness />,
} satisfies Meta<typeof CreateRoleDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Open: Story = {
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByRole("heading", { name: /^new role$/i })
    ).toBeInTheDocument();
    await expect(canvas.getByLabelText(/^role name$/i)).toBeInTheDocument();
    await expect(canvas.getByText(/^modules$/i)).toBeInTheDocument();
    await expect(
      canvas.getByRole("button", { name: /^configuration$/i })
    ).toBeInTheDocument();
  },
};

export const ConfigurationCategories: Story = {
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByRole("heading", { name: /^new role$/i })
    ).toBeInTheDocument();
    await userEvent.click(
      canvas.getByRole("button", { name: /^configuration$/i })
    );
    await expect(await canvas.findByText(/^categories$/i)).toBeInTheDocument();
    await expect(canvas.getByLabelText(/^user$/i)).toBeInTheDocument();
    await expect(canvas.getByLabelText(/^roles$/i)).toBeInTheDocument();
    await expect(canvas.getByLabelText(/^settings$/i)).toBeInTheDocument();
  },
};

export const UserSubcategories: Story = {
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByRole("heading", { name: /^new role$/i })
    ).toBeInTheDocument();
    await userEvent.click(
      canvas.getByRole("button", { name: /^configuration$/i })
    );
    await userEvent.click(
      await canvas.findByRole("button", { name: /^user$/i })
    );
    await expect(
      await canvas.findByLabelText(/^users\.manage$/i)
    ).toBeInTheDocument();
  },
};

export const RolesSubcategories: Story = {
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByRole("heading", { name: /^new role$/i })
    ).toBeInTheDocument();
    await userEvent.click(
      canvas.getByRole("button", { name: /^configuration$/i })
    );
    await userEvent.click(
      await canvas.findByRole("button", { name: /^roles$/i })
    );
    await expect(
      await canvas.findByLabelText(/^roles\.manage$/i)
    ).toBeInTheDocument();
  },
};

export const SubmitCreatesRole: Story = {
  play: async ({ canvas }) => {
    onCreateRole.mockClear();
    await expect(
      await canvas.findByRole("heading", { name: /^new role$/i })
    ).toBeInTheDocument();
    await userEvent.type(canvas.getByLabelText(/^role name$/i), "Buyer");
    await userEvent.click(canvas.getByRole("button", { name: /^buying$/i }));
    await userEvent.click(
      canvas.getByRole("button", { name: /^create role$/i })
    );
    await expect(onCreateRole).toHaveBeenCalled();
    const role = onCreateRole.mock.calls[0]?.[0] as {
      id: string;
      name: string;
      moduleIds: string[];
      categoryPaths: string[];
    };
    await expect(role.name).toBe("Buyer");
    await expect(role.id).toBeTruthy();
    await expect(role.moduleIds).toEqual(["buying"]);
  },
};
