import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ListBrowsePagination } from "./list-browse-pagination";

afterEach(() => {
  cleanup();
});

describe("ListBrowsePagination", () => {
  it("shows Previous and Next on a single page, both disabled", () => {
    render(
      <ListBrowsePagination offset={0} limit={50} total={12} itemCount={12} />
    );

    expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
  });

  it("enables Next when more rows remain", async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    render(
      <ListBrowsePagination
        offset={0}
        limit={50}
        total={80}
        itemCount={50}
        onPageChange={onPageChange}
      />
    );

    expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(onPageChange).toHaveBeenCalledWith(50);
  });

  it("enables Previous on a later page", async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    render(
      <ListBrowsePagination
        offset={50}
        limit={50}
        total={80}
        itemCount={30}
        onPageChange={onPageChange}
      />
    );

    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Previous" }));
    expect(onPageChange).toHaveBeenCalledWith(0);
  });
});
