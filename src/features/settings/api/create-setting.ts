import { SETTING_ENDPOINTS } from "@/features/settings/api/endpoints";
import {
  normalizeSetting,
  settingCreateRequestSchema,
  settingResponseDtoSchema,
  type Setting,
  type SettingCreateRequest,
} from "@/features/settings/model/setting.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";
import { settingValueToWire } from "@/lib/settings/setting-value-wire";

export async function createSetting(
  body: SettingCreateRequest
): Promise<Setting> {
  const payload = settingCreateRequestSchema.parse(body);
  const wirePayload = {
    ...payload,
    value: settingValueToWire(payload.type, payload.value),
  };
  const api = createAppApiClient();
  const { data } = await api.post<unknown>(SETTING_ENDPOINTS.list, wirePayload);

  const parsed = settingResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Setting was created but the response was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return normalizeSetting(parsed.data);
}