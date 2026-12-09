/**
 * Safe development logging helpers.
 * Never log credentials, tokens, or unfiltered payloads.
 */

const SENSITIVE_KEY =
  /(password|passwd|secret|token|authorization|cookie|session|refresh|access[_-]?token|api[_-]?key|ssn|pan)/i;

export function redactValue(key: string, value: unknown): unknown {
  if (SENSITIVE_KEY.test(key)) return "[REDACTED]";
  if (Array.isArray(value)) {
    return value.map((item, index) => redactValue(String(index), item));
  }
  if (value && typeof value === "object") {
    return redactRecord(value as Record<string, unknown>);
  }
  return value;
}

export function redactRecord(
  input: Record<string, unknown>
): Record<string, unknown> {
  const output: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(input)) {
    output[key] = redactValue(key, value);
  }
  return output;
}

export function redactHeaders(
  headers: HeadersInit | undefined
): Record<string, string> {
  if (!headers) return {};
  const normalized = new Headers(headers);
  const output: Record<string, string> = {};
  normalized.forEach((value, key) => {
    output[key] = SENSITIVE_KEY.test(key) ? "[REDACTED]" : value;
  });
  return output;
}

export function safeDevLog(
  label: string,
  details?: Record<string, unknown>
): void {
  if (process.env.NODE_ENV === "production") return;
  if (!details) {
    console.error(label);
    return;
  }
  console.error(label, redactRecord(details));
}
