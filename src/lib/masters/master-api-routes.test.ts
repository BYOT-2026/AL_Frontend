import { describe, expect, it } from "vitest";

import {
  ITEM_ENDPOINTS,
  MASTER_SCREEN_API,
  TEMP_ITEM_ENDPOINTS,
} from "@/lib/masters/master-api-routes";
import {
  CRM_MOCKS_ROUTE,
  STOCK_ITEMS_ROUTE,
} from "@/lib/routes/master-routes";

describe("master API routes", () => {
  it("maps Mocks screen to temp-items API", () => {
    expect(MASTER_SCREEN_API[CRM_MOCKS_ROUTE]).toEqual({
      queryModule: "temp-items",
      listPath: TEMP_ITEM_ENDPOINTS.list,
      apiResourceLabel: "temp-items (Mocks)",
    });
  });

  it("maps Items screen to items API with search", () => {
    expect(MASTER_SCREEN_API[STOCK_ITEMS_ROUTE].listPath).toBe(ITEM_ENDPOINTS.list);
    expect(MASTER_SCREEN_API[STOCK_ITEMS_ROUTE].searchPath).toBe(
      ITEM_ENDPOINTS.search
    );
  });
});