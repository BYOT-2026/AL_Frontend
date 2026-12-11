import { SETTING_ENDPOINTS } from "@/features/settings/api/endpoints";
import {
  normalizeSetting,
  settingResponseDtoSchema,
  settingUpdateRequestSchema,
  type Setting,
  type SettingUpdateRequest,
} from "@/features/settings/model/setting.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";
import { settingValueToWire } from "@/lib/settings/setting-value-wire";

function wireSettingUpdatePayload(
  payload: SettingUpdateRequest
): SettingUpdateRequest {
  if (payload.value == null || payload.value === "") return payload;
  if (!payload.type) return payload;
  return {
    ...payload,
    value: settingValueToWire(payload.type, payload.value),
  };
}

export async function updateSettingById(
  settingId: string,
  body: SettingUpdateRequest
): Promise<Setting> {
  const payload = wireSettingUpdatePayload(
    settingUpdateRequestSchema.parse(body)
  );
  const api = createAppApiClient();
  const { data } = await api.patch<unknown>(
    SETTING_ENDPOINTS.byId(settingId),
    payload
  );

  const parsed = settingResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Setting was updated but the response was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return normalizeSetting(parsed.data);
}