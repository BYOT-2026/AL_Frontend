import { describe, expect, it } from "vitest";

import {
  BUDGET_ALLOCATION_ROUTE,
  CRM_LEADS_ROUTE,
  OVERVIEW_DASHBOARD_ROUTE,
  CRM_WORKFLOW_ROUTE,
  POST_LOGIN_ROUTE,
  masterModuleNavIdForPath,
} from "@/lib/routes/master-routes";

describe("overview routes", () => {
  it("keeps dashboard and budget on overview prefixes", () => {
    expect(OVERVIEW_DASHBOARD_ROUTE).toBe("/overview-dashboard");
    expect(BUDGET_ALLOCATION_ROUTE).toBe("/overview-budget-allocation");
  });

  it("keeps workflow on /crm-workflow", () => {
    expect(CRM_WORKFLOW_ROUTE).toBe("/crm-workflow");
  });

  it("sends a successful sign-in to workflow", () => {
    expect(POST_LOGIN_ROUTE).toBe(CRM_WORKFLOW_ROUTE);
  });
});

describe("masterModuleNavIdForPath", () => {
  it("highlights Overview for dashboard, budget allocation, and workflow", () => {
    expect(masterModuleNavIdForPath(OVERVIEW_DASHBOARD_ROUTE)).toBe("overview");
    expect(masterModuleNavIdForPath(BUDGET_ALLOCATION_ROUTE)).toBe("overview");
    expect(masterModuleNavIdForPath(CRM_WORKFLOW_ROUTE)).toBe("overview");
  });

  it("highlights CRM for leads", () => {
    expect(masterModuleNavIdForPath(CRM_LEADS_ROUTE)).toBe("crm");
  });
});
