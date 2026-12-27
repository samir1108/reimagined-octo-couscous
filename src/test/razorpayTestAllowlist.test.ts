import { describe, expect, it } from "vitest";
import { isTestPaymentUser } from "../../supabase/functions/_shared/payment-config";

describe("Razorpay test account allowlist", () => {
  it("matches the configured email case-insensitively", () => {
    expect(isTestPaymentUser("SamirSourav7@Gmail.com", "samirsourav7@gmail.com", true)).toBe(true);
  });

  it("keeps other, unverified, and unconfigured users out of test mode", () => {
    expect(isTestPaymentUser("another@example.com", "samirsourav7@gmail.com", true)).toBe(false);
    expect(isTestPaymentUser("samirsourav7@gmail.com", "samirsourav7@gmail.com", false)).toBe(false);
    expect(isTestPaymentUser("samirsourav7@gmail.com", undefined, true)).toBe(false);
    expect(isTestPaymentUser("", " ", true)).toBe(false);
  });
});
