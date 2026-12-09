import * as React from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent } from "storybook/test";

import { Button } from "@/components/ui/button";
import { NewUserDialog } from "@/features/users/components/new-user-dialog";
import type { RoleOption } from "@/features/users/types/role-option";

const onCreateUser = fn();
const onNewRole = fn();
const onOpenChange = fn();

const SAMPLE_ROLES: RoleOption[] = [
  { id: "role-admin", name: "Admin" },
  { id: "role-editor", name: "Editor" },
  { id: "role-viewer", name: "Viewer" },
];

function NewUserDialogHarness({
  initialOpen = true,
  roles = SAMPLE_ROLES,
}: {
  initialOpen?: boolean;
  roles?: RoleOption[];
}) {
  const [open, setOpen] = React.useState(initialOpen);

  return (
    <div className="dark bg-background text-foreground min-h-dvh p-6">
      <Button
        type="button"
        size="sm"
        variant="saveSubmit"
        onClick={() => setOpen(true)}
      >
        + New User
      </Button>
      <NewUserDialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          onOpenChange(next);
        }}
        roles={roles}
        onNewRole={() => {
          setOpen(false);
          onNewRole();
        }}
        onCreateUser={onCreateUser}
      />
    </div>
  );
}

const meta = {
  component: NewUserDialog,
  parameters: { layout: "fullscreen" },
  args: {
    open: true,
    onOpenChange,
    roles: SAMPLE_ROLES,
    onNewRole,
    onCreateUser,
  },
  render: () => <NewUserDialogHarness />,
} satisfies Meta<typeof NewUserDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Open: Story = {
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByRole("heading", { name: /^new user$/i })
    ).toBeInTheDocument();
    await expect(canvas.getByLabelText(/^username$/i)).toBeInTheDocument();
    await expect(canvas.getByLabelText(/^password$/i)).toBeInTheDocument();
    await expect(canvas.getByLabelText(/^first name$/i)).toBeInTheDocument();
    await expect(canvas.getByLabelText(/^last name$/i)).toBeInTheDocument();
    await expect(
      canvas.getByLabelText(/^mobile number$/i)
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole("combobox", { name: /select a role|admin|editor|viewer/i })
    ).toBeInTheDocument();
  },
};

export const OpenFromButton: Story = {
  render: () => <NewUserDialogHarness initialOpen={false} />,
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: /\+ new user/i })
    );
    await expect(
      await canvas.findByRole("heading", { name: /^new user$/i })
    ).toBeInTheDocument();
  },
};

export const EmptyRoles: Story = {
  render: () => <NewUserDialogHarness roles={[]} />,
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByRole("heading", { name: /^new user$/i })
    ).toBeInTheDocument();
    await userEvent.click(
      canvas.getByRole("combobox", { name: /select a role/i })
    );
    await expect(
      await canvas.findByRole("option", { name: /\+ new role/i })
    ).toBeInTheDocument();
  },
};

export const NewRoleRedirects: Story = {
  play: async ({ canvas }) => {
    onNewRole.mockClear();
    await expect(
      await canvas.findByRole("heading", { name: /^new user$/i })
    ).toBeInTheDocument();
    await userEvent.click(
      canvas.getByRole("combobox", { name: /select a role|admin|editor|viewer/i })
    );
    await userEvent.click(
      await canvas.findByRole("option", { name: /\+ new role/i })
    );
    await expect(onNewRole).toHaveBeenCalled();
  },
};
