import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser, setSessionCookie } from "@/lib/auth/session";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/db/mongoose";
import { UserModel } from "@/lib/db/models/user";
import { computeLiteracyResult } from "@/lib/onboarding/assessment";
import { recommendCoursesForProfile } from "@/lib/catalog/repository";
import { sendWelcomeEmail } from "@/lib/providers/messaging/email";
import { jsonError, verifySameOrigin } from "@/lib/security/http";

const onboardingSchema = z.object({
  step: z.number().int().min(0).max(4),
  name: z.string().trim().min(2).max(80).optional(),
  city: z.string().trim().max(80).optional(),
  occupation: z.string().trim().max(80).optional(),
  ageGroup: z.string().trim().max(40).optional(),
  preferredLanguage: z.enum(["EN", "HI"]).optional(),
  goals: z.array(z.string().trim()).max(6).optional(),
  answers: z.record(z.string(), z.string()).optional(),
  complete: z.boolean().optional(),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return jsonError("Authentication required.", 401);
  }

  const recommended = recommendCoursesForProfile(
    user.goals,
    user.literacyLevel
  );

  return NextResponse.json({
    user,
    recommendedCourses: recommended.map((c) => ({
      slug: c.slug,
      titleEn: c.titleEn,
      subtitleEn: c.subtitleEn,
      level: c.level,
      isFree: c.isFree,
      pricePaise: c.pricePaise,
      totalDurationMin: c.totalDurationMin,
    })),
  });
}

export async function PATCH(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return jsonError("Invalid request origin.", 403);
  }

  const current = await getCurrentUser();
  if (!current) {
    return jsonError("Authentication required.", 401);
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }

  const parsed = onboardingSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      parsed.error.issues[0]?.message ?? "Invalid onboarding data.",
      400
    );
  }

  if (!isDatabaseConfigured()) {
    return jsonError("MongoDB is not configured.", 503);
  }

  await connectToDatabase();
  const user = await UserModel.findById(current.id);
  if (!user) {
    return jsonError("Account not found.", 404);
  }

  const data = parsed.data;
  if (data.name !== undefined) user.name = data.name;
  if (data.city !== undefined) user.city = data.city;
  if (data.occupation !== undefined) user.occupation = data.occupation;
  if (data.ageGroup !== undefined) user.ageGroup = data.ageGroup;
  if (data.preferredLanguage !== undefined) {
    user.preferredLanguage = data.preferredLanguage;
  }
  if (data.goals !== undefined) user.goals = data.goals;

  if (data.answers && Object.keys(data.answers).length > 0) {
    const result = computeLiteracyResult(data.answers);
    user.literacyScore = result.score;
    user.literacyLevel = result.level;
  } else if (!user.literacyLevel && data.complete) {
    user.literacyLevel = "BEGINNER";
  }

  user.onboardingStep = Math.max(user.onboardingStep, data.step);

  const justCompleted = Boolean(data.complete && !user.onboardingCompleted);
  if (data.complete) {
    user.accountIntent = "LEARNER";
    user.onboardingCompleted = true;
    user.onboardingStep = 4;
    if (!user.badges.includes("first-step")) {
      user.badges.push("first-step");
    }
  } else if (!user.accountIntent) {
    user.accountIntent = "LEARNER";
  }

  await user.save();

  await setSessionCookie({
    sub: String(user._id),
    email: user.email,
    role: user.role,
    name: user.name,
  });

  if (justCompleted) {
    await sendWelcomeEmail({
      email: user.email,
      name: user.name || "Learner",
      levelLabel: user.literacyLevel ?? "BEGINNER",
    }).catch(() => {
      // Do not fail onboarding completion if email delivery fails
    });
  }

  const recommended = recommendCoursesForProfile(
    user.goals,
    user.literacyLevel
  );

  return NextResponse.json({
    ok: true,
    onboardingCompleted: user.onboardingCompleted,
    onboardingStep: user.onboardingStep,
    literacyScore: user.literacyScore,
    literacyLevel: user.literacyLevel,
    recommendedCourses: recommended.map((c) => ({
      slug: c.slug,
      titleEn: c.titleEn,
      subtitleEn: c.subtitleEn,
      level: c.level,
      isFree: c.isFree,
      pricePaise: c.pricePaise,
      totalDurationMin: c.totalDurationMin,
    })),
  });
}
