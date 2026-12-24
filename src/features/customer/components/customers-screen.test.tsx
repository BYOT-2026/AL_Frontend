import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CustomersScreen } from "@/features/customer/components/customers-screen";
import { sampleCustomer } from "@/test/fixtures";

afterEach(() => {
  cleanup();
});

describe("CustomersScreen", () => {
  it("shows loading state", () => {
    render(<CustomersScreen isLoading customers={[]} total={0} />);
    expect(screen.getByText("Loading customers…")).toBeInTheDocument();
  });

  it("shows empty state", () => {
    render(<CustomersScreen customers={[]} total={0} />);
    expect(screen.getByText("No customers to display")).toBeInTheDocument();
  });

  it("shows error state with retry", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    render(
      <CustomersScreen isError customers={[]} total={0} onRetry={onRetry} />
    );
    await user.click(screen.getByRole("button", { name: "Retry" }));
    expect(onRetry).toHaveBeenCalled();
  });

  it("renders customer rows", () => {
    render(<CustomersScreen customers={[sampleCustomer]} total={1} />);
    expect(screen.getByText("Acme Lighting")).toBeInTheDocument();
    expect(screen.getByText("Active")).toBeInTheDocument();
  });

  it("always shows Previous and Next on a single page", () => {
    render(<CustomersScreen customers={[sampleCustomer]} total={1} />);
    expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
  });
});
