import { NextRequest, NextResponse } from "next/server";
import { guardProtectedApi } from "@/lib/auth/admin-guard";
import { courseReviewSchema } from "@/lib/admin/schemas";
import { InstructorModel } from "@/lib/db/models/instructor";
import { UserModel } from "@/lib/db/models/user";
import { jsonError } from "@/lib/security/http";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await guardProtectedApi(req, ["ADMIN"]);
  if (!guard.ok) return guard.response;

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }

  const parsed = courseReviewSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      parsed.error.issues[0]?.message ?? "Invalid review decision.",
      400
    );
  }

  const instructor = await InstructorModel.findById(id);
  if (!instructor) {
    return jsonError("Instructor application not found.", 404);
  }

  const approved = parsed.data.decision === "APPROVE";
  instructor.approvalStatus = approved ? "APPROVED" : "REJECTED";
  instructor.isActive = approved;
  instructor.reviewNotes = parsed.data.reviewNotes?.trim() || "";
  instructor.reviewedAt = new Date();
  await instructor.save();

  if (approved && instructor.userId) {
    await UserModel.updateOne(
      { _id: instructor.userId, role: { $ne: "ADMIN" } },
      { $set: { role: "INSTRUCTOR", name: instructor.name } }
    );
  }

  return NextResponse.json({
    ok: true,
    id: String(instructor._id),
    approvalStatus: instructor.approvalStatus,
  });
}
