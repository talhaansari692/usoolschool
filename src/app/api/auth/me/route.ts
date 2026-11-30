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

const updateNameSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter at least 2 characters for your name.")
    .max(80),
});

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

  const parsed = updateNameSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Invalid name.", 400);
  }

  if (!isDatabaseConfigured()) {
    return jsonError("MongoDB is not configured.", 503);
  }

  await connectToDatabase();
  const updated = await UserModel.findByIdAndUpdate(
    current.id,
    { $set: { name: parsed.data.name } },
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
      onboardingCompleted: updated.onboardingCompleted,
      onboardingStep: updated.onboardingStep,
    },
  });
}
