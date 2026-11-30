import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { getServerEnv } from "@/lib/env";

function getOtpSecret(): string {
  const env = getServerEnv();
  if (env.OTP_HMAC_SECRET && env.OTP_HMAC_SECRET.length >= 16) {
    return env.OTP_HMAC_SECRET;
  }
  if (env.NODE_ENV === "production") {
    throw new Error("OTP_HMAC_SECRET must be set in production.");
  }
  return "dev-only-usool-school-otp-secret";
}

export function generateOtpCode(): string {
  return String(randomInt(100000, 1000000));
}

export function hashOtpCode(email: string, code: string): string {
  const normalizedEmail = email.trim().toLowerCase();
  return createHmac("sha256", getOtpSecret())
    .update(`${normalizedEmail}:${code.trim()}`)
    .digest("hex");
}

export function verifyOtpHash(
  email: string,
  candidateCode: string,
  expectedHash: string
): boolean {
  const candidateHash = hashOtpCode(email, candidateCode);
  const a = Buffer.from(candidateHash, "hex");
  const b = Buffer.from(expectedHash, "hex");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
