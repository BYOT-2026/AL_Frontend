import * as React from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent } from "storybook/test";

import { AppHeader, AppWordmark } from "@/components/layouts/app-header";
import { Button } from "@/components/ui/button";
import { CreateRoleDialog } from "@/features/roles/components/create-role-dialog";
import { RolesScreen } from "@/features/roles/components/roles-screen";
import type { RoleListItem } from "@/features/roles/types/role-list-item";

const onNewRole = fn();

function RolesScreenHarness({
  initialRoles = [],
}: {
  initialRoles?: RoleListItem[];
}) {
  const [createOpen, setCreateOpen] = React.useState(false);
  const [roles, setRoles] = React.useState<RoleListItem[]>(initialRoles);

  return (
    <div className="dark bg-background text-foreground min-h-dvh">
      <AppHeader
        brand={<AppWordmark className="leading-none" />}
        title="Roles"
        actions={
          <Button
            type="button"
            size="sm"
            variant="saveSubmit"
            onClick={() => {
              onNewRole();
              setCreateOpen(true);
            }}
          >
            + New Role
          </Button>
        }
        className="pt-4 sm:pt-5"
      />
      <RolesScreen roles={roles} />
      <CreateRoleDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreateRole={(role) => setRoles((current) => [...current, role])}
      />
    </div>
  );
}

const meta = {
  component: RolesScreen,
  parameters: { layout: "fullscreen" },
  args: {
    roles: [],
  },
  render: () => <RolesScreenHarness />,
} satisfies Meta<typeof RolesScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("columnheader", { name: /^role$/i })
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole("columnheader", { name: /^categories$/i })
    ).toBeInTheDocument();
    await expect(canvas.getByText(/no roles to display/i)).toBeInTheDocument();
    await expect(
      canvas.getByRole("button", { name: /\+ new role/i })
    ).toBeInTheDocument();
  },
};

export const WithRoles: Story = {
  render: () => (
    <RolesScreenHarness
      initialRoles={[
        {
          id: "role-1",
          name: "Buyer",
          moduleIds: ["configuration"],
          categoryPaths: ["configuration/roles", "configuration/user"],
          subcategoryIds: [],
        },
      ]}
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/^buyer$/i)).toBeInTheDocument();
    await expect(canvas.getByText(/roles, user/i)).toBeInTheDocument();
  },
};

export const NewRoleOpensDialog: Story = {
  play: async ({ canvas }) => {
    onNewRole.mockClear();
    await userEvent.click(canvas.getByRole("button", { name: /\+ new role/i }));
    await expect(onNewRole).toHaveBeenCalled();
    await expect(
      await canvas.findByRole("heading", { name: /^new role$/i })
    ).toBeInTheDocument();
    await expect(canvas.getByLabelText(/^role name$/i)).toBeInTheDocument();
  },
};
