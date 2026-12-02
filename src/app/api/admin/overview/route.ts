import { NextRequest, NextResponse } from "next/server";
import { guardProtectedApi } from "@/lib/auth/admin-guard";
import { CategoryModel } from "@/lib/db/models/category";
import { CourseModel } from "@/lib/db/models/course";
import {
  CertificateModel,
  ContactMessageModel,
  EnrollmentModel,
  LiveClassModel,
  NewsletterModel,
} from "@/lib/db/models/engagement";
import { UserModel } from "@/lib/db/models/user";
import { isDatabaseConfigured } from "@/lib/db/mongoose";
import { SEED_CATEGORIES, SEED_COURSES, SEED_LIVE_CLASSES } from "@/lib/catalog/courses";

export async function GET(req: NextRequest) {
  const guard = await guardProtectedApi(req, ["ADMIN", "INSTRUCTOR"], {
    requireDb: false,
  });
  if (!guard.ok) return guard.response;

  if (!isDatabaseConfigured()) {
    const videoLessons = SEED_COURSES.reduce(
      (sum, c) =>
        sum +
        c.modules.reduce(
          (mSum, m) => mSum + m.lessons.filter((l) => l.type === "VIDEO").length,
          0
        ),
      0
    );
    return NextResponse.json({
      dbConnected: false,
      stats: {
        categories: SEED_CATEGORIES.length,
        courses: SEED_COURSES.length,
        publishedCourses: SEED_COURSES.length,
        videoLessons,
        users: 0,
        enrollments: 0,
        certificates: 0,
        liveClasses: SEED_LIVE_CLASSES.length,
      },
      inquiries: [],
      subscribers: [],
    });
  }

  try {
    const dbGuard = await guardProtectedApi(req, ["ADMIN", "INSTRUCTOR"]);
    if (!dbGuard.ok) return dbGuard.response;

    const [
      categories,
      courses,
      publishedCourses,
      allCoursesDocs,
      users,
      enrollments,
      certificates,
      liveClasses,
      inquiries,
      subscribers,
    ] = await Promise.all([
      CategoryModel.countDocuments(),
      CourseModel.countDocuments(),
      CourseModel.countDocuments({ status: "PUBLISHED" }),
      CourseModel.find({}, { modules: 1 }).lean(),
      UserModel.countDocuments(),
      EnrollmentModel.countDocuments(),
      CertificateModel.countDocuments(),
      LiveClassModel.countDocuments(),
      ContactMessageModel.find().sort({ createdAt: -1 }).limit(20).lean(),
      NewsletterModel.find().sort({ createdAt: -1 }).limit(20).lean(),
    ]);

    const videoLessons = allCoursesDocs.reduce(
      (sum, c) =>
        sum +
        (c.modules ?? []).reduce(
          (mSum, m) =>
            mSum + (m.lessons ?? []).filter((l) => l.type === "VIDEO").length,
          0
        ),
      0
    );

    return NextResponse.json({
      dbConnected: true,
      stats: {
        categories,
        courses,
        publishedCourses,
        videoLessons,
        users,
        enrollments,
        certificates,
        liveClasses,
      },
      inquiries: inquiries.map((m) => ({
        id: String(m._id),
        name: m.name,
        email: m.email,
        topic: m.topic,
        message: m.message,
        createdAt: new Date(m.createdAt).toISOString(),
      })),
      subscribers: subscribers.map((s) => ({
        id: String(s._id),
        email: s.email,
        locale: s.locale,
        createdAt: new Date(s.createdAt).toISOString(),
      })),
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to load admin overview." },
      { status: 503 }
    );
  }
}
