import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { guardProtectedApi } from "@/lib/auth/admin-guard";
import { EnrollmentModel } from "@/lib/db/models/engagement";
import { OrderModel } from "@/lib/db/models/order";
import { getCourseBySlug, getUserEnrollments } from "@/lib/catalog/repository";
import { jsonError } from "@/lib/security/http";

const enrollSchema = z.object({
  courseSlug: z.string().trim().min(2),
});

export async function GET(req: NextRequest) {
  const guard = await guardProtectedApi(req, ["LEARNER", "INSTRUCTOR", "ADMIN"], {
    requireDb: false,
  });
  if (!guard.ok) return guard.response;

  const enrollments = await getUserEnrollments(guard.user.id);
  return NextResponse.json({ enrollments });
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

  const parsed = enrollSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("Invalid course slug.", 400);
  }

  const course = await getCourseBySlug(parsed.data.courseSlug);
  if (!course) {
    return jsonError("Course not found.", 404);
  }

  if (!course.isFree && course.pricePaise > 0) {
    const paidOrder = await OrderModel.findOne({
      userId: guard.user.id,
      courseSlug: course.slug,
      status: "PAID",
    }).lean();

    if (!paidOrder) {
      return jsonError(
        "Payment is required before enrolling in this paid course.",
        402
      );
    }
  }

  const enrollment = await EnrollmentModel.findOneAndUpdate(
    { userId: guard.user.id, courseSlug: course.slug },
    {
      $setOnInsert: {
        userId: guard.user.id,
        courseSlug: course.slug,
        progressPercent: 0,
        completedLessonSlugs: [],
        enrolledAt: new Date(),
      },
    },
    { upsert: true, new: true }
  );

  return NextResponse.json({
    ok: true,
    enrollment: {
      courseSlug: enrollment.courseSlug,
      progressPercent: enrollment.progressPercent,
      completedLessonSlugs: enrollment.completedLessonSlugs,
      enrolledAt: new Date(enrollment.enrolledAt).toISOString(),
    },
  });
}
