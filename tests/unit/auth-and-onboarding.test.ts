// @vitest-environment node
import { describe, it, expect, beforeEach } from "vitest";
import { generateOtpCode, hashOtpCode, verifyOtpHash } from "@/lib/auth/otp";
import { signSessionToken, verifySessionToken } from "@/lib/auth/session";
import { checkRateLimit, resetRateLimiter } from "@/lib/rate-limit";
import { computeLiteracyResult } from "@/lib/onboarding/assessment";
import { recommendCoursesForProfile } from "@/lib/catalog/repository";
import { formatRupeesFromPaise } from "@/lib/catalog/courses";

describe("Email OTP & Session Security", () => {
  beforeEach(() => {
    resetRateLimiter();
  });

  it("generates 6-digit OTPs and verifies HMAC hashes securely", () => {
    const code = generateOtpCode();
    expect(code).toMatch(/^\d{6}$/);

    const hash = hashOtpCode("Learner@Example.com", code);
    expect(verifyOtpHash("learner@example.com", code, hash)).toBe(true);
    expect(verifyOtpHash("learner@example.com", "000000", hash)).toBe(false);
    expect(verifyOtpHash("other@example.com", code, hash)).toBe(false);
  });

  it("signs and verifies JWT session payloads with RBAC roles", async () => {
    const token = await signSessionToken({
      sub: "507f1f77bcf86cd799439011",
      email: "ananya@usoolschool.in",
      role: "INSTRUCTOR",
      name: "Ananya Deshmukh",
    });

    const verified = await verifySessionToken(token);
    expect(verified).toEqual({
      sub: "507f1f77bcf86cd799439011",
      email: "ananya@usoolschool.in",
      role: "INSTRUCTOR",
      name: "Ananya Deshmukh",
    });

    expect(await verifySessionToken("invalid.jwt.token")).toBeNull();
  });

  it("enforces sliding-window rate limits", () => {
    expect(checkRateLimit("k", 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit("k", 2, 60_000).allowed).toBe(true);
    const blocked = checkRateLimit("k", 2, 60_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSec).toBeGreaterThanOrEqual(1);
  });
});

describe("Onboarding Assessment & Recommendations", () => {
  it("computes BEGINNER vs INTERMEDIATE level from the 5-question quiz", () => {
    const low = computeLiteracyResult({ q1: "a", q2: "b" });
    expect(low.score).toBe(0);
    expect(low.level).toBe("BEGINNER");

    const high = computeLiteracyResult({
      q1: "b",
      q2: "a",
      q3: "c",
      q4: "a",
      q5: "b",
    });
    expect(high.score).toBe(5);
    expect(high.level).toBe("INTERMEDIATE");
  });

  it("recommends matching multi-category courses and formats rupee pricing cleanly", () => {
    const recs = recommendCoursesForProfile(["career-skills", "study-systems"]);
    const slugs = recs.map((c) => c.slug);
    expect(slugs).toContain("workplace-communication-and-excel");
    expect(slugs).toContain("concept-clarity-study-systems");

    expect(formatRupeesFromPaise(0)).toBe("Free");
    expect(formatRupeesFromPaise(49900)).toBe("₹499");
  });
});
