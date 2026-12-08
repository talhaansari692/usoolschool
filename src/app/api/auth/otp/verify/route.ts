import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/db/mongoose";
import { OtpTokenModel } from "@/lib/db/models/otp-token";
import { InstructorModel } from "@/lib/db/models/instructor";
import { UserModel } from "@/lib/db/models/user";
import { verifyOtpHash } from "@/lib/auth/otp";
import { setSessionCookie } from "@/lib/auth/session";
import { getServerEnv } from "@/lib/env";
import { checkRateLimit } from "@/lib/rate-limit";
import { getClientIp, jsonError, verifySameOrigin } from "@/lib/security/http";
import { logger } from "@/lib/logger";

const verifyOtpSchema = z.object({
  email: z.string().trim().email("Valid email is required."),
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Please enter the 6-digit verification code."),
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(80)
    .optional(),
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

  const parsed = verifyOtpSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Invalid input.", 400);
  }

  const email = parsed.data.email.toLowerCase();
  const ip = getClientIp(req);

  const verifyLimit = checkRateLimit(`otp:verify:${ip}:${email}`, 12, 10 * 60 * 1000);
  if (!verifyLimit.allowed) {
    return jsonError(
      `Too many verification attempts. Try again in ${verifyLimit.retryAfterSec}s.`,
      429
    );
  }

  if (!isDatabaseConfigured()) {
    return jsonError("MongoDB is not configured yet.", 503);
  }

  try {
    await connectToDatabase();

    const tokenDoc = await OtpTokenModel.findOne({
      email,
      consumed: false,
      expiresAt: { $gt: new Date() },
    }).sort({ createdAt: -1 });

    if (!tokenDoc) {
      return jsonError("This code has expired or is invalid. Request a new code.", 401);
    }

    if (tokenDoc.attempts >= 5) {
      tokenDoc.consumed = true;
      await tokenDoc.save();
      return jsonError("Too many incorrect attempts. Please request a new code.", 401);
    }

    const isValid = verifyOtpHash(email, parsed.data.code, tokenDoc.codeHash);
    if (!isValid) {
      tokenDoc.attempts += 1;
      if (tokenDoc.attempts >= 5) {
        tokenDoc.consumed = true;
      }
      await tokenDoc.save();
      return jsonError("Incorrect verification code. Please check and try again.", 401);
    }

    tokenDoc.consumed = true;
    await tokenDoc.save();

    const adminList = (getServerEnv().ADMIN_EMAILS ?? "")
      .split(",")
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean);
    const shouldBeAdmin = adminList.includes(email);

    let user = await UserModel.findOne({ email });
    if (!user) {
      user = await UserModel.create({
        email,
        name: parsed.data.name,
        role: shouldBeAdmin ? "ADMIN" : "LEARNER",
        emailVerifiedAt: new Date(),
        preferredLanguage: "EN",
        onboardingCompleted: false,
        onboardingStep: 0,
      });
    } else {
      let dirty = false;
      if (shouldBeAdmin && user.role !== "ADMIN") {
        user.role = "ADMIN";
        dirty = true;
      }
      if (!user.emailVerifiedAt) {
        user.emailVerifiedAt = new Date();
        dirty = true;
      }
      if (!user.name && parsed.data.name) {
        user.name = parsed.data.name;
        dirty = true;
      }
      if (dirty) await user.save();
    }

    if (!user.isActive) {
      return jsonError("This account is disabled. Contact support.", 403);
    }

    await setSessionCookie({
      sub: String(user._id),
      email: user.email,
      role: user.role,
      name: user.name,
    });

    logger.info("auth.otp.verified", { role: user.role });

    const instructorApp = await InstructorModel.findOne({
      $or: [{ userId: user._id }, { email: user.email }],
    })
      .select({ approvalStatus: 1 })
      .lean();

    const hasInstructorApplication = Boolean(instructorApp);
    const instructorApprovalStatus = instructorApp?.approvalStatus ?? null;
    const needsName = !user.name || user.name.trim().length === 0;
    const needsRoleChoice =
      user.role === "LEARNER" &&
      !hasInstructorApplication &&
      (!user.accountIntent || !user.onboardingCompleted);

    return NextResponse.json({
      ok: true,
      needsName,
      needsRoleChoice,
      onboardingCompleted: user.onboardingCompleted,
      hasInstructorApplication,
      instructorApprovalStatus,
      user: {
        id: String(user._id),
        email: user.email,
        name: user.name,
        role: user.role,
        accountIntent: user.accountIntent,
        onboardingCompleted: user.onboardingCompleted,
        onboardingStep: user.onboardingStep,
      },
    });
  } catch (err) {
    logger.error("auth.otp.verify_error", {
      reason: err instanceof Error ? err.message : "unknown",
    });
    return jsonError("Could not complete verification. Please try again.", 503);
  }
}
