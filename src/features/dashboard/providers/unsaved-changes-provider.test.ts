import { describe, expect, it } from "vitest";

import { isDocumentNavigationBlocked } from "@/features/dashboard/providers/unsaved-changes-provider";

describe("isDocumentNavigationBlocked", () => {
  it("does not block read-only screens", () => {
    expect(
      isDocumentNavigationBlocked({
        editable: false,
        hasPersistedId: true,
        isDirty: true,
      })
    ).toBe(false);
  });

  it("blocks new draft documents", () => {
    expect(
      isDocumentNavigationBlocked({
        editable: true,
        hasPersistedId: false,
        isDirty: false,
      })
    ).toBe(true);
  });

  it("blocks dirty saved drafts", () => {
    expect(
      isDocumentNavigationBlocked({
        editable: true,
        hasPersistedId: true,
        isDirty: true,
      })
    ).toBe(true);
  });

  it("allows navigation when saved draft is clean", () => {
    expect(
      isDocumentNavigationBlocked({
        editable: true,
        hasPersistedId: true,
        isDirty: false,
      })
    ).toBe(false);
  });
});