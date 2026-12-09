import type { FieldErrors, FieldValues } from "react-hook-form";

/**
 * Focus the first invalid field after client or server validation failure.
 * Prefers elements matching `[name="<field>"]`, then `#<field>`.
 */
export function focusFirstError<TFieldValues extends FieldValues>(
  errors: FieldErrors<TFieldValues>,
  root: ParentNode = document
): void {
  const names = Object.keys(errors);
  if (names.length === 0) return;

  for (const name of names) {
    const byName = root.querySelector<HTMLElement>(
      `[name="${CSS.escape(name)}"]`
    );
    if (byName && typeof byName.focus === "function") {
      byName.focus();
      return;
    }

    const byId = root.querySelector<HTMLElement>(`#${CSS.escape(name)}`);
    if (byId && typeof byId.focus === "function") {
      byId.focus();
      return;
    }
  }
}
