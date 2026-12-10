import { describe, expect, it, vi } from "vitest";

import {
  registerAuthFailureHandler,
  runAuthFailureHandler,
} from "@/lib/auth/auth-failure";
import { beginSignOut, endSignOut } from "@/lib/auth/sign-out-state";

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

  it("does not run the handler while signing out", async () => {
    const handler = vi.fn();
    registerAuthFailureHandler(handler);
    beginSignOut();

    await runAuthFailureHandler();

    expect(handler).not.toHaveBeenCalled();
    endSignOut();
    registerAuthFailureHandler(null);
  });
});