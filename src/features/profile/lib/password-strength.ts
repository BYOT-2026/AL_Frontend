export type PasswordStrengthLabel = "Weak" | "Fair" | "Good" | "Strong";

export type PasswordStrengthChecks = {
  minLength: boolean;
  uppercase: boolean;
  special: boolean;
  digit: boolean;
};

export type PasswordStrengthResult = {
  score: 0 | 1 | 2 | 3 | 4;
  /** 0–100 for Progress. */
  percent: number;
  label: PasswordStrengthLabel | null;
  checks: PasswordStrengthChecks;
  /** All four rules satisfied. */
  isStrong: boolean;
};

const LABELS: Record<1 | 2 | 3 | 4, PasswordStrengthLabel> = {
  1: "Weak",
  2: "Fair",
  3: "Good",
  4: "Strong",
};

/**
 * Password strength: min 8 chars, one uppercase, one special, one digit.
 * Score is the count of rules met (0–4).
 */
export function evaluatePasswordStrength(
  password: string
): PasswordStrengthResult {
  const checks: PasswordStrengthChecks = {
    minLength: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
    digit: /\d/.test(password),
  };

  const score = (Object.values(checks).filter(Boolean).length) as
    | 0
    | 1
    | 2
    | 3
    | 4;

  return {
    score,
    percent: score * 25,
    label: score === 0 ? null : LABELS[score],
    checks,
    isStrong: score === 4,
  };
}

export const PASSWORD_STRENGTH_HINT =
  "8+ chars, 1 capital, 1 digit, 1 special";
