/** Read-only field text when the value is missing (matches list cells and quotation details). */
export function displayTextOrEmDash(value: string | null | undefined): string {
  const trimmed = (value ?? "").trim();
  return trimmed === "" ? "—" : trimmed;
}