import { SETTING_ENDPOINTS } from "@/features/settings/api/endpoints";
import {
  listSettingsQuerySchema,
  normalizeSetting,
  SETTINGS_LIST_PAGE_LIMIT,
  settingListResponseDtoSchema,
  type ListSettingsQuery,
  type Setting,
} from "@/features/settings/model/setting.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";
import {
  compareGstRatesForDisplaySort,
  formatGstRateForDisplay,
} from "@/lib/masters/format-gst-rate";
import { DROPDOWN_SETTING_TYPE } from "@/lib/settings/dropdown-setting-types";

export type SettingListPage = {
  items: Setting[];
  limit: number;
  offset: number;
  total: number;
};

export async function listSettings(
  query: ListSettingsQuery = {}
): Promise<SettingListPage> {
  const params = listSettingsQuerySchema.parse(query);
  const api = createAppApiClient();
  const { data } = await api.get<unknown>(SETTING_ENDPOINTS.list, {
    query: {
      ...(params.type ? { type: params.type } : {}),
      ...(params.status ? { status: params.status } : {}),
      ...(params.limit !== undefined ? { limit: params.limit } : {}),
      ...(params.offset !== undefined ? { offset: params.offset } : {}),
    },
  });

  const parsed = settingListResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Settings list payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return {
    items: parsed.data.items.map(normalizeSetting),
    limit: parsed.data.limit,
    offset: parsed.data.offset,
    total: parsed.data.total,
  };
}

/** Fetches every row for a filter by paging at {@link SETTINGS_LIST_PAGE_LIMIT}. */
export async function listSettingsAllPages(
  query: Omit<ListSettingsQuery, "limit" | "offset"> = {}
): Promise<SettingListPage> {
  const limit = SETTINGS_LIST_PAGE_LIMIT;
  let offset = 0;
  const items: Setting[] = [];
  let total = 0;

  for (;;) {
    const page = await listSettings({ ...query, limit, offset });
    total = page.total;
    items.push(...page.items);
    if (page.items.length === 0 || items.length >= total) {
      break;
    }
    offset += page.items.length;
  }

  return { items, limit, offset: 0, total };
}

/** Active setting values for a dropdown `type`, sorted for display. */
export async function listActiveSettingValues(type: string): Promise<string[]> {
  const page = await listSettingsAllPages({
    type,
    status: "active",
  });
  return [...page.items]
    .map((item) => item.value.trim())
    .filter((value) => value.length > 0)
    .map((value) =>
      type === DROPDOWN_SETTING_TYPE.gstRate
        ? formatGstRateForDisplay(value)
        : value
    )
    .filter((value) => value.length > 0)
    .sort((a, b) =>
      type === DROPDOWN_SETTING_TYPE.gstRate
        ? compareGstRatesForDisplaySort(a, b)
        : a.localeCompare(b, undefined, { sensitivity: "base" })
    );
}