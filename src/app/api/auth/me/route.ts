import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser, setSessionCookie } from "@/lib/auth/session";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/db/mongoose";
import { UserModel } from "@/lib/db/models/user";
import { jsonError, verifySameOrigin } from "@/lib/security/http";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ authenticated: false, user: null }, { status: 200 });
  }
  return NextResponse.json({ authenticated: true, user }, { status: 200 });
}

const updateProfileSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Please enter at least 2 characters for your name.")
      .max(80)
      .optional(),
    accountIntent: z.enum(["LEARNER", "INSTRUCTOR"]).optional(),
  })
  .refine(
    (data) => data.name !== undefined || data.accountIntent !== undefined,
    { message: "Please provide profile details to update." }
  );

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

  const parsed = updateProfileSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Invalid profile update.", 400);
  }

  if (!current.name && !parsed.data.name) {
    return jsonError("Please enter at least 2 characters for your name.", 400);
  }

  if (!isDatabaseConfigured()) {
    return jsonError("MongoDB is not configured.", 503);
  }

  await connectToDatabase();
  const updates: Record<string, unknown> = {};
  if (parsed.data.name !== undefined) {
    updates.name = parsed.data.name;
  }
  if (parsed.data.accountIntent !== undefined) {
    updates.accountIntent = parsed.data.accountIntent;
  }

  const updated = await UserModel.findByIdAndUpdate(
    current.id,
    { $set: updates },
    { new: true }
  );

  if (!updated) {
    return jsonError("Account not found.", 404);
  }

  await setSessionCookie({
    sub: String(updated._id),
    email: updated.email,
    role: updated.role,
    name: updated.name,
  });

  return NextResponse.json({
    ok: true,
    user: {
      id: String(updated._id),
      email: updated.email,
      name: updated.name,
      role: updated.role,
      accountIntent: updated.accountIntent,
      onboardingCompleted: updated.onboardingCompleted,
      onboardingStep: updated.onboardingStep,
    },
  });
}
