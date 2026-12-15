import { describe, expect, it } from "vitest";
import type { FieldErrors } from "react-hook-form";

import {
  firstFormErrorMessage,
  formFieldErrorMessage,
} from "@/lib/forms/focus";

describe("firstFormErrorMessage", () => {
  it("reads nested line field messages", () => {
    const errors: FieldErrors<{ supplierId: string; lines: { qty: string }[] }> =
      {
        lines: [
          undefined,
          { qty: { type: "custom", message: "Enter quantity" } },
        ],
      };

    expect(firstFormErrorMessage(errors)).toBe("Enter quantity");
  });

  it("reads array root messages", () => {
    const errors: FieldErrors<{ lines: unknown }> = {
      lines: {
        root: { type: "custom", message: "Add at least one line" },
      },
    };

    expect(firstFormErrorMessage(errors)).toBe("Add at least one line");
  });
});

describe("formFieldErrorMessage", () => {
  it("reads direct and root messages on array fields", () => {
    expect(
      formFieldErrorMessage({ type: "custom", message: "Direct" })
    ).toBe("Direct");
    expect(
      formFieldErrorMessage({
        root: { type: "custom", message: "Root" },
      })
    ).toBe("Root");
  });
});