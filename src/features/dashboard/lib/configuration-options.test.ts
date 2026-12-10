import { describe, expect, it } from "vitest";

import {
  CONFIGURATION_OPTION_PERMISSIONS,
  hrefForConfigurationOption,
} from "@/features/dashboard/lib/configuration-options";

describe("configuration-options", () => {
  it("maps configuration flyout ids to app routes", () => {
    expect(hrefForConfigurationOption("users")).toBe("/configuration-users");
    expect(hrefForConfigurationOption("roles")).toBe("/configuration-roles");
    expect(hrefForConfigurationOption("settings")).toBe("/configuration-settings");
  });

  it("gates roles and users behind manage permissions", () => {
    expect(CONFIGURATION_OPTION_PERMISSIONS.roles).toBe("roles.manage");
    expect(CONFIGURATION_OPTION_PERMISSIONS.users).toBe("users.manage");
    expect(CONFIGURATION_OPTION_PERMISSIONS.settings).toBeUndefined();
  });
});