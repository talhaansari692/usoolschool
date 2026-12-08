import { NextRequest, NextResponse } from "next/server";
import { guardProtectedApi } from "@/lib/auth/admin-guard";
import { instructorApplicationSchema, slugifyText } from "@/lib/admin/schemas";
import { InstructorModel } from "@/lib/db/models/instructor";
import { UserModel } from "@/lib/db/models/user";
import { jsonError } from "@/lib/security/http";

export async function GET(req: NextRequest) {
  const guard = await guardProtectedApi(req, ["LEARNER", "INSTRUCTOR", "ADMIN"]);
  if (!guard.ok) return guard.response;

  const application = await InstructorModel.findOne({
    $or: [{ userId: guard.user.id }, { email: guard.user.email }],
  }).lean();

  if (!application) {
    return NextResponse.json({ application: null });
  }

  return NextResponse.json({
    application: {
      id: String(application._id),
      name: application.name,
      role: application.role,
      city: application.city,
      specialty: application.specialty,
      categorySlug: application.categorySlug,
      bio: application.bio,
      photoUrl: application.photoUrl ?? "",
      sampleVideoUrl: application.sampleVideoUrl ?? "",
      approvalStatus: application.approvalStatus,
      reviewNotes: application.reviewNotes ?? "",
      updatedAt: application.updatedAt,
    },
  });
}

export async function POST(req: NextRequest) {
  const guard = await guardProtectedApi(req, ["LEARNER", "INSTRUCTOR", "ADMIN"]);
  if (!guard.ok) return guard.response;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }

  const parsed = instructorApplicationSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      parsed.error.issues[0]?.message ?? "Invalid instructor application.",
      400
    );
  }

  const existing = await InstructorModel.findOne({
    $or: [{ userId: guard.user.id }, { email: guard.user.email }],
  });

  if (existing && existing.approvalStatus === "APPROVED" && guard.user.role === "INSTRUCTOR") {
    return jsonError("You are already an approved instructor.", 409);
  }

  const baseSlug = slugifyText(parsed.data.name) || "instructor";
  const uniqueSlug = existing?.slug || `${baseSlug}-${guard.user.id.slice(-5)}`;

  const doc = await InstructorModel.findOneAndUpdate(
    { $or: [{ userId: guard.user.id }, { email: guard.user.email }] },
    {
      $set: {
        userId: guard.user.id,
        email: guard.user.email,
        slug: uniqueSlug,
        name: parsed.data.name,
        role: parsed.data.role,
        city: parsed.data.city,
        specialty: parsed.data.specialty,
        categorySlug: parsed.data.categorySlug,
        bio: parsed.data.bio,
        photoUrl: parsed.data.photoUrl ?? "",
        sampleVideoUrl: parsed.data.sampleVideoUrl ?? "",
        approvalStatus: guard.user.role === "ADMIN" ? "APPROVED" : "PENDING",
        isActive: guard.user.role === "ADMIN",
        reviewNotes: "",
      },
    },
    { upsert: true, new: true }
  );

  await UserModel.updateOne(
    { _id: guard.user.id },
    {
      $set: {
        accountIntent: "INSTRUCTOR",
        onboardingCompleted: true,
        onboardingStep: 4,
        ...(guard.user.name ? {} : { name: parsed.data.name }),
        ...(guard.user.city ? {} : { city: parsed.data.city }),
      },
    }
  );

  return NextResponse.json({
    ok: true,
    application: {
      id: String(doc._id),
      approvalStatus: doc.approvalStatus,
      name: doc.name,
    },
  });
}
