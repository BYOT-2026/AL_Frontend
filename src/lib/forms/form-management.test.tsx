import * as React from "react";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { applyServerFieldErrors } from "@/lib/forms/server-errors";
import {
  demoProfileSchema,
  type DemoProfileValues,
} from "@/lib/forms/validation";

afterEach(() => {
  cleanup();
});

function MinimalDemoForm({
  submitDelayMs = 50,
  serverFieldErrors,
  serverFormError,
  onSubmitted,
}: {
  submitDelayMs?: number;
  serverFieldErrors?: Record<string, string>;
  serverFormError?: string;
  onSubmitted?: (values: DemoProfileValues) => void;
}) {
  const form = useForm<DemoProfileValues>({
    resolver: zodResolver(demoProfileSchema),
    defaultValues: {
      fullName: "",
      email: "",
      role: "editor",
      department: "",
      notes: "",
      newsletter: false,
      notifications: true,
      password: "",
      confirmPassword: "",
      product: "",
      searchableItem: "",
    },
  });
  const [formError, setFormError] = React.useState<string | null>(null);

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);
    await new Promise((resolve) => setTimeout(resolve, submitDelayMs));
    if (serverFieldErrors) {
      applyServerFieldErrors(form.setError, serverFieldErrors);
      return;
    }
    if (serverFormError) {
      setFormError(serverFormError);
      return;
    }
    onSubmitted?.(values);
  });

  return (
    <form onSubmit={onSubmit} noValidate>
      {formError ? <div role="alert">{formError}</div> : null}
      <FormField
        label="Full name"
        htmlFor="fullName"
        required
        error={form.formState.errors.fullName?.message}
      >
        <Input id="fullName" {...form.register("fullName")} />
      </FormField>
      <FormField
        label="Email"
        htmlFor="email"
        required
        error={form.formState.errors.email?.message}
      >
        <Input id="email" type="email" {...form.register("email")} />
      </FormField>
      <FormField
        label="Password"
        htmlFor="password"
        required
        error={form.formState.errors.password?.message}
      >
        <Input id="password" type="password" {...form.register("password")} />
      </FormField>
      <FormField
        label="Confirm password"
        htmlFor="confirmPassword"
        required
        error={form.formState.errors.confirmPassword?.message}
      >
        <Input
          id="confirmPassword"
          type="password"
          {...form.register("confirmPassword")}
        />
      </FormField>
      <Button type="submit" disabled={form.formState.isSubmitting}>
        {form.formState.isSubmitting ? "Saving…" : "Save profile"}
      </Button>
      <Button
        type="button"
        onClick={() => {
          form.reset();
          setFormError(null);
        }}
      >
        Reset
      </Button>
    </form>
  );
}

async function fillValid(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText(/full name/i), "Ada Lovelace");
  await user.type(screen.getByLabelText(/^email/i), "ada@example.com");
  await user.type(screen.getByLabelText(/^password/i), "password1");
  await user.type(screen.getByLabelText(/confirm password/i), "password1");
}

describe("demoProfileSchema", () => {
  it("requires fields and enforces cross-field password match", () => {
    expect(
      demoProfileSchema.safeParse({
        fullName: "",
        email: "bad",
        role: "",
        newsletter: false,
        notifications: true,
        password: "short",
        confirmPassword: "short",
      }).success
    ).toBe(false);

    expect(
      demoProfileSchema.safeParse({
        fullName: "Ada",
        email: "ada@example.com",
        role: "editor",
        newsletter: false,
        notifications: true,
        password: "password1",
        confirmPassword: "password2",
      }).success
    ).toBe(false);

    expect(
      demoProfileSchema.safeParse({
        fullName: "Ada",
        email: "ada@example.com",
        role: "editor",
        newsletter: false,
        notifications: true,
        password: "password1",
        confirmPassword: "password1",
      }).success
    ).toBe(true);
  });
});

describe("form management behaviours", () => {
  it("validates required fields", async () => {
    const user = userEvent.setup();
    render(<MinimalDemoForm />);
    await user.click(screen.getByRole("button", { name: /save profile/i }));
    expect(
      await screen.findByText(/full name is required/i)
    ).toBeInTheDocument();
  });

  it("rejects mismatched passwords", async () => {
    const user = userEvent.setup();
    render(<MinimalDemoForm />);
    await user.type(screen.getByLabelText(/full name/i), "Ada");
    await user.type(screen.getByLabelText(/^email/i), "ada@example.com");
    await user.type(screen.getByLabelText(/^password/i), "password1");
    await user.type(screen.getByLabelText(/confirm password/i), "password2");
    await user.click(screen.getByRole("button", { name: /save profile/i }));
    expect(
      await screen.findByText(/passwords must match/i)
    ).toBeInTheDocument();
  });

  it("submits successfully and disables while pending", async () => {
    const user = userEvent.setup();
    const onSubmitted = vi.fn();
    render(<MinimalDemoForm submitDelayMs={150} onSubmitted={onSubmitted} />);
    await fillValid(user);
    await user.click(screen.getByRole("button", { name: /save profile/i }));
    expect(screen.getByRole("button", { name: /saving/i })).toBeDisabled();
    await waitFor(() => expect(onSubmitted).toHaveBeenCalledTimes(1));
  });

  it("maps server field errors and form-level errors", async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <MinimalDemoForm
        serverFieldErrors={{ email: "Email is already registered" }}
      />
    );
    await fillValid(user);
    await user.click(screen.getByRole("button", { name: /save profile/i }));
    expect(
      await screen.findByText(/email is already registered/i)
    ).toBeInTheDocument();
    unmount();

    render(<MinimalDemoForm serverFormError="Server rejected the request." />);
    await fillValid(user);
    await user.click(screen.getByRole("button", { name: /save profile/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      /server rejected the request/i
    );
  });

  it("resets field values", async () => {
    const user = userEvent.setup();
    render(<MinimalDemoForm />);
    const name = screen.getByLabelText(/full name/i);
    await user.type(name, "Temp");
    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(name).toHaveValue("");
  });
});

describe("applyServerFieldErrors", () => {
  it("maps field errors through setError", () => {
    const setError = vi.fn();
    applyServerFieldErrors(setError, {
      email: "Taken",
      name: ["Required"],
    });
    expect(setError).toHaveBeenCalledWith("email", {
      type: "server",
      message: "Taken",
    });
    expect(setError).toHaveBeenCalledWith("name", {
      type: "server",
      message: "Required",
    });
  });
});
