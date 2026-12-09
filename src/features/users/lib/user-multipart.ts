/**
 * multipart/form-data bodies for POST/PATCH /api/v1/users (`profile` file field).
 */
export function buildUserWriteFormData(
  fields: Record<string, string | null | undefined>,
  profileFile?: File | null
): FormData {
  const form = new FormData();
  for (const [key, value] of Object.entries(fields)) {
    if (value === undefined) continue;
    if (value === null) {
      form.append(key, "");
      continue;
    }
    form.append(key, value);
  }
  if (profileFile) {
    form.append("profile", profileFile);
  }
  return form;
}