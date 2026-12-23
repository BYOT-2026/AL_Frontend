import { describe, expect, it } from "vitest";

import {
  activityCreateRequestSchema,
  activityListResponseDtoSchema,
  activityResponseDtoSchema,
} from "@/features/activity/model/activity.types";

/**
 * Property keys from the backend OpenAPI `ActivityResponse` (activities).
 * `ActivityResponse.type` is an unconstrained string; the server also returns
 * `system_log` and related server rows (draft, submit, onboarded narrative in `remarks`).
 */
const OPENAPI_KEYS = {
  ActivityCreateRequest: [
    "date",
    "document_number",
    "reason",
    "reference_id",
    "remarks",
    "status",
    "time",
    "type",
    "via",
  ],
  ActivityResponse: [
    "created_at",
    "date",
    "document_id",
    "document_number",
    "document_type",
    "id",
    "reason",
    "reference_id",
    "remarks",
    "status",
    "time",
    "type",
    "updated_at",
    "via",
  ],
  ActivityListResponse: ["items", "limit", "offset", "total"],
};

function schemaKeys(schema: { shape: Record<string, unknown> }): string[] {
  return Object.keys(schema.shape).sort();
}

describe("activity OpenAPI contract", () => {
  it("matches ActivityCreateRequest keys", () => {
    expect(schemaKeys(activityCreateRequestSchema)).toEqual(
      [...OPENAPI_KEYS.ActivityCreateRequest].sort()
    );
  });

  it("matches ActivityResponse keys", () => {
    expect(schemaKeys(activityResponseDtoSchema)).toEqual(
      [...OPENAPI_KEYS.ActivityResponse].sort()
    );
  });

  it("matches ActivityListResponse keys", () => {
    expect(schemaKeys(activityListResponseDtoSchema)).toEqual(
      [...OPENAPI_KEYS.ActivityListResponse].sort()
    );
  });
});
