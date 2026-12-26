import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { UserAccessDialog } from "./user-access-dialog";

const { get, put } = vi.hoisted(() => ({ get: vi.fn(), put: vi.fn() }));
vi.mock("@/lib/api/client", () => ({
  createAppApiClient: () => ({ get, put }),
}));

it("loads and saves user overrides and displays the effective keys returned by the backend", async () => {
  const user = userEvent.setup();
  const endpoint = "/api/v1/users/user-1/permissions";
  const initial = {
    user_id: "user-1",
    role: "sales_rep",
    grants: ["dashboard.view"],
    revokes: [],
    effective: ["dashboard.view", "exclude.refund"],
  };
  get.mockResolvedValue({ data: initial });
  put.mockResolvedValue({
    data: {
      ...initial,
      revokes: ["exclude.refund"],
      effective: ["dashboard.view"],
    },
  });
  const onSaved = vi.fn().mockResolvedValue(undefined);
  render(
    <QueryClientProvider client={new QueryClient()}>
      <UserAccessDialog
        user={{
          id: "user-1",
          username: "priya",
          firstName: "Priya",
          lastName: "",
          role: "sales_rep",
          status: "active",
          phone: null,
        }}
        catalogue={[
          { key: "exclude.refund", description: "", isVisible: true },
        ]}
        roles={[{ code: "sales_rep", permissions: ["exclude.refund"] }]}
        onSaved={onSaved}
      />
    </QueryClientProvider>
  );
  await user.click(screen.getByRole("button", { name: "Permissions" }));
  const dialog = screen.getByRole("dialog", { name: /User permissions/ });
  const revoke = await within(dialog).findByRole("group", {
    name: "Revoke from role",
  });
  expect(get).toHaveBeenCalledWith(endpoint);
  const effective = within(dialog).getByRole("heading", {
    name: "Effective access",
  }).parentElement;
  if (!effective) throw new Error("Effective access section is missing");
  expect(within(effective).getByText("exclude.refund")).toBeInTheDocument();
  await user.click(
    within(revoke).getByRole("checkbox", { name: "exclude.refund" })
  );
  expect(within(effective).getByText("exclude.refund")).toBeInTheDocument();
  await user.click(
    within(dialog).getByRole("button", { name: "Save permissions" })
  );
  await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1));
  expect(put).toHaveBeenCalledWith(endpoint, {
    grants: ["dashboard.view"],
    revokes: ["exclude.refund"],
  });
  expect(
    within(effective).queryByText("exclude.refund")
  ).not.toBeInTheDocument();
  expect(within(effective).getByText("dashboard.view")).toBeInTheDocument();
});
