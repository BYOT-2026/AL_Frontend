import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { StatusBadge } from "./status-badge";

describe("StatusBadge", () => {
  it("renders status label", () => {
    render(<StatusBadge status="Partial" />);
    expect(screen.getByText("Partial")).toBeInTheDocument();
  });

  it("accepts explicit tone", () => {
    render(<StatusBadge status="Custom" tone="indigo" />);
    expect(screen.getByText("Custom")).toBeInTheDocument();
  });
});
