import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { guardProtectedApi } from "@/lib/auth/admin-guard";
import {
  CertificateModel,
  EnrollmentModel,
} from "@/lib/db/models/engagement";
import { OrderModel } from "@/lib/db/models/order";
import { getCourseBySlug } from "@/lib/catalog/repository";
import { jsonError } from "@/lib/security/http";

const progressSchema = z.object({
  lessonSlug: z.string().trim().min(1),
  completed: z.boolean().default(true),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const guard = await guardProtectedApi(req, ["LEARNER", "INSTRUCTOR", "ADMIN"]);
  if (!guard.ok) return guard.response;

  const { slug } = await params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }

  const parsed = progressSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("Invalid lesson progress payload.", 400);
  }

  const course = await getCourseBySlug(slug);
  if (!course) {
    return jsonError("Course not found.", 404);
  }

  const allLessonSlugs = course.modules.flatMap((m) =>
    m.lessons.map((l) => l.slug)
  );
  if (!allLessonSlugs.includes(parsed.data.lessonSlug)) {
    return jsonError("Lesson not found in this course.", 404);
  }

  let enrollment = await EnrollmentModel.findOne({
    userId: guard.user.id,
    courseSlug: slug,
  });

  if (!enrollment) {
    if (!course.isFree && course.pricePaise > 0) {
      const paidOrder = await OrderModel.findOne({
        userId: guard.user.id,
        courseSlug: slug,
        status: "PAID",
      }).lean();
      if (!paidOrder) {
        return jsonError("Please complete course payment first.", 402);
      }
    }
    enrollment = await EnrollmentModel.create({
      userId: guard.user.id,
      courseSlug: slug,
      progressPercent: 0,
      completedLessonSlugs: [],
      enrolledAt: new Date(),
    });
  }

  const completedSet = new Set(enrollment.completedLessonSlugs ?? []);
  if (parsed.data.completed) {
    completedSet.add(parsed.data.lessonSlug);
  } else {
    completedSet.delete(parsed.data.lessonSlug);
  }

  const completedLessonSlugs = allLessonSlugs.filter((s) =>
    completedSet.has(s)
  );
  const progressPercent =
    allLessonSlugs.length > 0
      ? Math.round((completedLessonSlugs.length / allLessonSlugs.length) * 100)
      : 0;

  enrollment.completedLessonSlugs = completedLessonSlugs;
  enrollment.progressPercent = progressPercent;
  enrollment.lastWatchedLessonSlug = parsed.data.lessonSlug;
  enrollment.lastAccessedAt = new Date();
  if (progressPercent === 100 && !enrollment.completedAt) {
    enrollment.completedAt = new Date();
  }
  await enrollment.save();

  let certificateId: string | null = null;
  if (progressPercent === 100) {
    const existingCert = await CertificateModel.findOne({
      userId: guard.user.id,
      courseSlug: slug,
    }).lean();

    if (existingCert) {
      certificateId = existingCert.certificateId;
    } else {
      const code = `US-${randomBytes(4).toString("hex").toUpperCase()}`;
      const createdCert = await CertificateModel.create({
        certificateId: code,
        userId: guard.user.id,
        userName: guard.user.name || guard.user.email.split("@")[0] || "Learner",
        userEmail: guard.user.email,
        courseSlug: course.slug,
        courseTitle: course.titleEn,
        categoryName: course.categoryNameEn,
        issuedAt: new Date(),
      });
      certificateId = createdCert.certificateId;
    }
  }

  return NextResponse.json({
    ok: true,
    progressPercent,
    completedLessonSlugs,
    certificateId,
  });
}
