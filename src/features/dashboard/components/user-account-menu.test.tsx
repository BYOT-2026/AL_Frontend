import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { UserAccountMenu } from "@/features/dashboard/components/user-account-menu";

afterEach(() => {
  cleanup();
});

describe("UserAccountMenu", () => {
  it("opens the same bottom sheet as the other mobile flyouts", async () => {
    const user = userEvent.setup();
    const onProfile = vi.fn();
    render(
      <UserAccountMenu
        username="demo"
        initials="DM"
        layout="bottom-tab"
        showTooltip={false}
        onProfile={onProfile}
        onSignOut={vi.fn()}
      />
    );

    await user.click(
      screen.getByRole("button", { name: /account menu for demo/i })
    );

    expect(
      await screen.findByRole("heading", { name: "Account" })
    ).toBeVisible();
    expect(screen.getByRole("button", { name: "Profile" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Theme" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Sign out" })).toBeVisible();
    expect(screen.queryByRole("menuitem", { name: "Profile" })).toBeNull();

    await user.click(screen.getByRole("button", { name: "Profile" }));
    expect(onProfile).toHaveBeenCalledTimes(1);
  });
});
