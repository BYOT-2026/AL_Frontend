import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { AppHeaderBreadcrumb } from "@/components/shared/app-header-breadcrumb";
import { DocumentHeaderStatusBadges } from "@/components/shared/document-header-status-badges";
import { StatusBadge } from "@/components/ui/status-badge";

afterEach(() => {
  cleanup();
});

describe("AppHeaderBreadcrumb", () => {
  it("stacks status badges under the breadcrumb on mobile", () => {
    render(
      <AppHeaderBreadcrumb
        segments={[
          { label: "Selling", href: "/selling" },
          { label: "Final Order" },
          { label: "FO-26-27-001" },
        ]}
        trailing={
          <DocumentHeaderStatusBadges>
            <StatusBadge status="Billed" />
            <StatusBadge status="Saved" />
          </DocumentHeaderStatusBadges>
        }
      />
    );

    const trail = screen.getByRole("navigation");
    const group = trail.parentElement?.parentElement;
    expect(group?.className).toContain("flex-col");
    expect(group?.className).toContain("md:flex-row");
    expect(screen.getByText("Billed")).toBeVisible();
    expect(screen.getByText("Saved")).toBeVisible();
  });
});
