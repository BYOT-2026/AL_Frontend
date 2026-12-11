import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { SuppliersScreen } from "@/features/supplier/components/suppliers-screen";
import { sampleSupplier } from "@/test/fixtures";

afterEach(() => {
  cleanup();
});

describe("SuppliersScreen", () => {
  it("shows loading state", () => {
    render(<SuppliersScreen isLoading suppliers={[]} total={0} />);
    expect(screen.getByText("Loading suppliers…")).toBeInTheDocument();
  });

  it("shows empty state", () => {
    render(<SuppliersScreen suppliers={[]} total={0} />);
    expect(screen.getByText("No suppliers to display")).toBeInTheDocument();
  });

  it("shows error state", () => {
    render(<SuppliersScreen isError suppliers={[]} total={0} />);
    expect(screen.getByText("Could not load suppliers")).toBeInTheDocument();
  });

  it("renders supplier rows", async () => {
    const user = userEvent.setup();
    const onEdit = vi.fn();
    render(
      <SuppliersScreen
        suppliers={[sampleSupplier]}
        total={1}
        onEditSupplier={onEdit}
      />
    );
    expect(screen.getByText("Wire Co")).toBeInTheDocument();
    expect(screen.getByText("8800000000")).toBeInTheDocument();
    expect(screen.getByText("Active")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Edit" }));
    expect(onEdit).toHaveBeenCalledWith(sampleSupplier);
  });
});