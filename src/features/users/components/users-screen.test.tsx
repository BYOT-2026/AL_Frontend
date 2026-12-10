import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { UsersScreen } from "@/features/users/components/users-screen";
import { sampleRole, sampleUser } from "@/test/fixtures";

afterEach(() => {
  cleanup();
});

describe("UsersScreen", () => {
  it("shows loading state", () => {
    render(<UsersScreen isLoading users={[]} total={0} />);
    expect(screen.getByText("Loading users…")).toBeInTheDocument();
  });

  it("shows empty state", () => {
    render(<UsersScreen users={[]} total={0} />);
    expect(screen.getByText("No users to display")).toBeInTheDocument();
  });

  it("shows error state", () => {
    render(
      <UsersScreen
        isError
        errorMessage="You do not have permission to perform this action."
        users={[]}
        total={0}
      />
    );
    expect(screen.getByText("Could not load users")).toBeInTheDocument();
  });

  it("renders user rows and search", async () => {
    const user = userEvent.setup();
    render(
      <UsersScreen
        users={[sampleUser]}
        roles={[{ code: sampleRole.code, name: sampleRole.name }]}
        total={1}
      />
    );

    expect(screen.getByText("priya")).toBeInTheDocument();
    expect(screen.getByText("Active")).toBeInTheDocument();

    await user.type(screen.getByLabelText("Search users"), "nobody");
    expect(screen.getByText("No users match your search")).toBeInTheDocument();
  });
});