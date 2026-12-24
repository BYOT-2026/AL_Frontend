import type { paths } from "@/features/dashboard/api/dashboard-api.generated";
import { createAppApiClient } from "@/lib/api/client";

export type DashboardPath = keyof paths;
export type DashboardData<Path extends DashboardPath> =
  paths[Path]["get"]["responses"][200]["content"]["application/json"];
export type DashboardParams<Path extends DashboardPath> =
  paths[Path]["get"]["parameters"]["query"];

export async function getDashboardMetric<Path extends DashboardPath>(
  path: Path,
  query: DashboardParams<Path>,
  signal?: AbortSignal
): Promise<DashboardData<Path>> {
  const { data } = await createAppApiClient().get<DashboardData<Path>>(path, {
    query,
    signal,
  });
  return data;
}
