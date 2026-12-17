import * as React from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent } from "storybook/test";

import { AppHeader, AppWordmark } from "@/components/layouts/app-header";
import { Button } from "@/components/ui/button";
import { CreateRoleDialog } from "@/features/roles/components/create-role-dialog";
import { RolesScreen } from "@/features/roles/components/roles-screen";
import type { RoleApiItem } from "@/features/roles/types/role-api.types";
import type { RoleListItem } from "@/features/roles/types/role-list-item";

const onNewRole = fn();

const onEditRole = fn();

const SAMPLE_API_ROLES: RoleApiItem[] = [
  {
    id: "01a25a24-2195-7e2b-9b79-ed8461cc7728",
    code: "owner",
    name: "Owner",
    isSystem: true,
    status: "active",
    permissions: ["users.manage", "roles.manage"],
    superiorRoles: [],
  },
  {
    id: "01a25a24-2195-7e2b-9b79-ed8461cc7729",
    code: "sales_rep",
    name: "Sales rep",
    isSystem: false,
    status: "active",
    permissions: ["sales_order.create"],
    superiorRoles: ["owner"],
  },
];

function RolesScreenHarness({
  initialRoles = [],
}: {
  initialRoles?: RoleApiItem[];
}) {
  const [createOpen, setCreateOpen] = React.useState(false);
  const [roles, setRoles] = React.useState<RoleApiItem[]>(initialRoles);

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
      <RolesScreen
        roles={roles}
        onEditRole={(role) => {
          onEditRole(role);
        }}
      />
      <CreateRoleDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreateRole={(_role: RoleListItem) => {
          setRoles(SAMPLE_API_ROLES);
        }}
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
      canvas.getByRole("columnheader", { name: /^type$/i })
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole("columnheader", { name: /^permissions$/i })
    ).toBeInTheDocument();
    await expect(canvas.getByText(/no roles to display/i)).toBeInTheDocument();
    await expect(
      canvas.getByRole("button", { name: /\+ new role/i })
    ).toBeInTheDocument();
  },
};

export const WithRoles: Story = {
  render: () => <RolesScreenHarness initialRoles={SAMPLE_API_ROLES} />,
  play: async ({ canvas }) => {
    expect(canvas.getAllByRole("cell", { name: /^owner$/i })).toHaveLength(2);
    await expect(canvas.getByRole("cell", { name: /^2$/ })).toBeInTheDocument();
    await expect(canvas.getByText(/^system$/i)).toBeInTheDocument();
    await expect(canvas.getByText(/^custom$/i)).toBeInTheDocument();
    await expect(
      canvas.getByRole("button", { name: /^view$/i })
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole("button", { name: /^edit$/i })
    ).toBeInTheDocument();
  },
};

export const NewRoleOpensDialog: Story = {
  play: async ({ canvas }) => {
    onNewRole.mockClear();
    await userEvent.click(
      canvas.getByRole("button", { name: /\+ new role/i })
    );
    await expect(
      await canvas.findByRole("heading", { name: /^create role$/i })
    ).toBeInTheDocument();
  },
};