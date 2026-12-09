import { describe, expect, it } from "vitest";

import { evaluatePasswordStrength } from "@/features/profile/lib/password-strength";

describe("evaluatePasswordStrength", () => {
  it("scores empty as 0", () => {
    const result = evaluatePasswordStrength("");
    expect(result.score).toBe(0);
    expect(result.percent).toBe(0);
    expect(result.label).toBeNull();
    expect(result.isStrong).toBe(false);
  });

  it("requires all four rules for Strong", () => {
    const result = evaluatePasswordStrength("Abcdef1!");
    expect(result.checks).toEqual({
      minLength: true,
      uppercase: true,
      special: true,
      digit: true,
    });
    expect(result.score).toBe(4);
    expect(result.percent).toBe(100);
    expect(result.label).toBe("Strong");
    expect(result.isStrong).toBe(true);
  });

  it("counts partial rules", () => {
    expect(evaluatePasswordStrength("abcdefgh").score).toBe(1);
    expect(evaluatePasswordStrength("Abcdefgh").score).toBe(2);
    expect(evaluatePasswordStrength("Abcdefg1").score).toBe(3);
    expect(evaluatePasswordStrength("Abcdefg1").label).toBe("Good");
  });
});
