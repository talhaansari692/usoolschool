import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/db/mongoose";
import { OtpTokenModel } from "@/lib/db/models/otp-token";
import { generateOtpCode, hashOtpCode } from "@/lib/auth/otp";
import { checkRateLimit } from "@/lib/rate-limit";
import { sendOtpEmail } from "@/lib/providers/messaging/email";
import { getServerEnv } from "@/lib/env";
import { getClientIp, jsonError, verifySameOrigin } from "@/lib/security/http";
import { logger } from "@/lib/logger";

const sendOtpSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
});

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return jsonError("Invalid request origin.", 403);
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }

  const parsed = sendOtpSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Invalid email.", 400);
  }

  const email = parsed.data.email.toLowerCase();
  const ip = getClientIp(req);

  const ipLimit = checkRateLimit(`otp:send:ip:${ip}`, 10, 10 * 60 * 1000);
  if (!ipLimit.allowed) {
    return jsonError(
      `Too many OTP requests. Please try again in ${ipLimit.retryAfterSec}s.`,
      429
    );
  }

  const emailLimit = checkRateLimit(`otp:send:email:${email}`, 5, 10 * 60 * 1000);
  if (!emailLimit.allowed) {
    return jsonError(
      `Please wait ${emailLimit.retryAfterSec}s before requesting another code.`,
      429
    );
  }

  if (!isDatabaseConfigured()) {
    return jsonError(
      "MongoDB is not configured yet. Set DATABASE_URL in .env to enable sign-in.",
      503
    );
  }

  let phase: "config" | "database" | "delivery" = "config";
  try {
    const ttlMinutes = getServerEnv().OTP_TTL_MINUTES;
    const code = generateOtpCode();
    const codeHash = hashOtpCode(email, code);

    phase = "database";
    await connectToDatabase();

    // Invalidate previous unused OTPs for this email
    await OtpTokenModel.updateMany(
      { email, consumed: false },
      { $set: { consumed: true } }
    );

    await OtpTokenModel.create({
      email,
      codeHash,
      attempts: 0,
      expiresAt: new Date(Date.now() + ttlMinutes * 60 * 1000),
      consumed: false,
    });

    phase = "delivery";
    const delivery = await sendOtpEmail({ email, code, ttlMinutes });
    if (!delivery.delivered) {
      logger.error("auth.otp.delivery_failed");
      return jsonError("Unable to send verification code right now.", 502);
    }

    return NextResponse.json({
      ok: true,
      ttlMinutes,
      ...(delivery.devPreviewCode ? { devPreviewCode: delivery.devPreviewCode } : {}),
    });
  } catch (err) {
    logger.error("auth.otp.send_error", {
      phase,
      errorType: err instanceof Error ? err.constructor.name : "unknown",
    });
    if (phase === "delivery") {
      return jsonError("Unable to send verification code right now.", 502);
    }
    return jsonError(
      "Sign-in is temporarily unavailable. Please try again shortly.",
      503
    );
  }
}
