import type { FieldError, FieldErrors, FieldValues } from "react-hook-form";

const FIELD_ERROR_META_KEYS = new Set(["message", "type", "ref", "types"]);

function isMessageFieldError(value: unknown): value is { message: string } {
  return (
    typeof value === "object" &&
    value !== null &&
    "message" in value &&
    typeof (value as { message?: unknown }).message === "string" &&
    (value as { message: string }).message.length > 0
  );
}

type LocatedFormError = {
  fieldPath: string;
  message: string;
};

function locateFirstFormError(
  errors: FieldErrors,
  prefix = ""
): LocatedFormError | undefined {
  for (const key of Object.keys(errors)) {
    const value = errors[key];
    if (!value || typeof value !== "object") continue;

    if (key === "root" && isMessageFieldError(value)) {
      if (!prefix) continue;
      return { fieldPath: prefix, message: value.message };
    }

    const fieldPath = prefix ? `${prefix}.${key}` : key;
    const childKeys = Object.keys(value).filter(
      (childKey) => !FIELD_ERROR_META_KEYS.has(childKey)
    );

    if (childKeys.length === 0 && isMessageFieldError(value)) {
      return { fieldPath, message: value.message };
    }

    if (childKeys.length > 0) {
      const nested = locateFirstFormError(value as FieldErrors, fieldPath);
      if (nested) return nested;
    }
  }

  return undefined;
}

function focusFieldByPath(fieldPath: string, root: ParentNode): boolean {
  const byName = root.querySelector<HTMLElement>(
    `[name="${CSS.escape(fieldPath)}"]`
  );
  if (byName && typeof byName.focus === "function") {
    byName.focus();
    byName.scrollIntoView({ block: "nearest", behavior: "smooth" });
    return true;
  }

  const byId = root.querySelector<HTMLElement>(`#${CSS.escape(fieldPath)}`);
  if (byId && typeof byId.focus === "function") {
    byId.focus();
    byId.scrollIntoView({ block: "nearest", behavior: "smooth" });
    return true;
  }

  const byMarker = root.querySelector<HTMLElement>(
    `[data-form-error-for="${CSS.escape(fieldPath)}"]`
  );
  if (byMarker) {
    byMarker.scrollIntoView({ block: "nearest", behavior: "smooth" });
    const focusable = byMarker.querySelector<HTMLElement>(
      "input,button,select,textarea,[tabindex]:not([tabindex='-1'])"
    );
    if (focusable && typeof focusable.focus === "function") {
      focusable.focus();
    }
    return true;
  }

  return false;
}

/** First client-side validation message in stable field order. */
export function firstFormErrorMessage<TFieldValues extends FieldValues>(
  errors: FieldErrors<TFieldValues>
): string | undefined {
  return locateFirstFormError(errors)?.message;
}

/** Message on a field or array root (React Hook Form + Zod). */
export function formFieldErrorMessage(
  error: FieldError | FieldErrors | undefined
): string | undefined {
  if (!error) return undefined;
  if (isMessageFieldError(error)) return error.message;
  if (
    typeof error === "object" &&
    "root" in error &&
    isMessageFieldError(error.root)
  ) {
    return error.root.message;
  }
  return undefined;
}

/**
 * Focus the first invalid field after client or server validation failure.
 * Walks nested paths (`lines.0.qty`) and scrolls to `[data-form-error-for]`.
 */
export function focusFirstError<TFieldValues extends FieldValues>(
  errors: FieldErrors<TFieldValues>,
  root: ParentNode = document
): void {
  const first = locateFirstFormError(errors);
  if (!first) return;
  focusFieldByPath(first.fieldPath, root);
}