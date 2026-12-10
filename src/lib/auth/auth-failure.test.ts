import { describe, expect, it, vi } from "vitest";

import {
  registerAuthFailureHandler,
  runAuthFailureHandler,
} from "@/lib/auth/auth-failure";

describe("runAuthFailureHandler", () => {
  it("runs a single handler when many 401s arrive together", async () => {
    const handler = vi.fn(
      () => new Promise<void>((resolve) => setTimeout(resolve, 20))
    );
    registerAuthFailureHandler(handler);

    await Promise.all([
      runAuthFailureHandler(),
      runAuthFailureHandler(),
      runAuthFailureHandler(),
    ]);

    expect(handler).toHaveBeenCalledOnce();
    registerAuthFailureHandler(null);
  });
});