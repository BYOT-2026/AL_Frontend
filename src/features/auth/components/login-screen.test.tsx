import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { LoginScreen } from "@/features/auth/components/login-screen";

afterEach(() => {
  cleanup();
});

describe("LoginScreen", () => {
  it("shows API auth errors in an alert", () => {
    render(<LoginScreen formError="Incorrect Password." />);
    expect(screen.getByRole("alert")).toHaveTextContent("Incorrect Password.");
  });

  it("shows the brand tagline in the app header", () => {
    render(<LoginScreen />);
    expect(screen.getByText("Let there be Light")).toBeInTheDocument();
    expect(screen.getByText("Arkah Lighting")).toBeInTheDocument();
  });

  it("shows the two-line hero heading", () => {
    render(<LoginScreen />);
    expect(
      screen.getByRole("heading", { name: /a brighter way to work/i })
    ).toBeInTheDocument();
  });

  it("requires username and password before submit", async () => {
    const user = userEvent.setup();
    const onSubmitCredentials = vi.fn();
    render(<LoginScreen onSubmitCredentials={onSubmitCredentials} />);

    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(screen.getByText("Username is required")).toBeInTheDocument();
    expect(screen.getByText("Password is required")).toBeInTheDocument();
    expect(onSubmitCredentials).not.toHaveBeenCalled();
  });

  it("submits validated credentials", async () => {
    const user = userEvent.setup();
    const onSubmitCredentials = vi.fn();
    render(<LoginScreen onSubmitCredentials={onSubmitCredentials} />);

    await user.type(screen.getByLabelText(/username/i), "owner");
    await user.type(
      screen.getByPlaceholderText("Enter your password"),
      "secret"
    );
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(onSubmitCredentials).toHaveBeenCalledWith({
      username: "owner",
      password: "secret",
    });
  });
});
