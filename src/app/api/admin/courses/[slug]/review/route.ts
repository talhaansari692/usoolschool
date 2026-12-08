import { NextRequest, NextResponse } from "next/server";
import { guardProtectedApi } from "@/lib/auth/admin-guard";
import { courseReviewSchema } from "@/lib/admin/schemas";
import { CourseModel } from "@/lib/db/models/course";
import { jsonError } from "@/lib/security/http";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const guard = await guardProtectedApi(req, ["ADMIN"]);
  if (!guard.ok) return guard.response;

  const { slug } = await params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }

  const parsed = courseReviewSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      parsed.error.issues[0]?.message ?? "Invalid review payload.",
      400
    );
  }

  const approved = parsed.data.decision === "APPROVE";
  const updates = approved
    ? {
        status: "PUBLISHED",
        publishedAt: new Date(),
        reviewNotes: "",
        reviewedBy: guard.user.email,
        reviewedAt: new Date(),
      }
    : {
        status: "DRAFT",
        reviewNotes:
          parsed.data.reviewNotes?.trim() ||
          "Returned to draft by Admin. Please review video content and resubmit.",
        reviewedBy: guard.user.email,
        reviewedAt: new Date(),
      };

  const updated = await CourseModel.findOneAndUpdate(
    { slug },
    { $set: updates },
    { new: true }
  );

  if (!updated) {
    return jsonError("Course not found.", 404);
  }

  return NextResponse.json({
    ok: true,
    slug: updated.slug,
    status: updated.status,
  });
}
