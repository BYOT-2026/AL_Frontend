import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { RolesScreen } from "@/features/roles/components/roles-screen";
import { sampleRole } from "@/test/fixtures";

afterEach(() => {
  cleanup();
});

describe("RolesScreen", () => {
  it("shows loading state", () => {
    render(<RolesScreen isLoading roles={[]} />);
    expect(screen.getAllByText("Loading roles…").length).toBeGreaterThan(0);
  });

  it("shows empty state", () => {
    render(<RolesScreen roles={[]} />);
    expect(screen.getByText("No roles to display")).toBeInTheDocument();
  });

  it("shows error state and retry", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    render(
      <RolesScreen
        isError
        errorMessage="Sign in required."
        onRetry={onRetry}
      />
    );
    expect(screen.getByText("Could not load roles")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Retry" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("lists roles and filters by search", async () => {
    const user = userEvent.setup();
    const sales = { ...sampleRole, id: "2", code: "sales_rep", name: "Sales" };
    render(<RolesScreen roles={[sampleRole, sales]} />);

    expect(screen.getByText("Owner")).toBeInTheDocument();
    expect(screen.getByText("Sales")).toBeInTheDocument();

    await user.type(screen.getByLabelText("Search roles"), "sales");
    expect(screen.queryByText("Owner")).not.toBeInTheDocument();
    expect(screen.getByText("Sales")).toBeInTheDocument();
    expect(screen.getByText("1 matching role")).toBeInTheDocument();
  });

  it("offers Edit for system and custom roles when a handler is provided", () => {
    const custom = {
      ...sampleRole,
      id: "2",
      code: "custom",
      name: "Custom",
      isSystem: false,
    };
    render(
      <RolesScreen
        roles={[sampleRole, custom]}
        onEditRole={vi.fn()}
      />
    );

    expect(screen.getAllByRole("button", { name: "Edit" })).toHaveLength(2);
  });
});