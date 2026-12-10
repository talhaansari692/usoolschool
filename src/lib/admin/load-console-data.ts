import { connectToDatabase, isDatabaseConfigured } from "@/lib/db/mongoose";
import {
  getAllCategoriesForAdmin,
  getAllCoursesForAdmin,
} from "@/lib/catalog/repository";
import { getManagedLiveClasses } from "@/lib/live-classes/repository";
import {
  CertificateModel,
  ContactMessageModel,
  EnrollmentModel,
} from "@/lib/db/models/engagement";
import { InstructorModel } from "@/lib/db/models/instructor";
import { UserModel } from "@/lib/db/models/user";
import type {
  AdminInquirySummary,
  AdminInstructorAppSummary,
  AdminOverviewStats,
  AdminUserSummary,
} from "@/components/admin/admin-console-client";

export async function loadConsoleData(isAdmin: boolean, instructorUserId?: string) {
  const [categories, courses, liveClasses] = await Promise.all([
    getAllCategoriesForAdmin(),
    getAllCoursesForAdmin(isAdmin ? undefined : instructorUserId),
    getManagedLiveClasses(isAdmin ? undefined : instructorUserId),
  ]);

  const videoLessons = courses.reduce(
    (sum, c) =>
      sum +
      c.modules.reduce(
        (mSum, m) => mSum + m.lessons.filter((l) => l.type === "VIDEO").length,
        0
      ),
    0
  );

  let dbConnected = false;
  let users: AdminUserSummary[] = [];
  let inquiries: AdminInquirySummary[] = [];
  let instructorApplications: AdminInstructorAppSummary[] = [];
  let userCount = 0;
  let enrollmentCount = 0;
  let certificateCount = 0;

  if (isDatabaseConfigured()) {
    try {
      await connectToDatabase();
      dbConnected = true;

      const [uCount, eCount, certCount, inquiryDocs, userDocs, instructorAppDocs] =
        await Promise.all([
          UserModel.countDocuments(),
          EnrollmentModel.countDocuments(),
          CertificateModel.countDocuments(),
          isAdmin
            ? ContactMessageModel.find({ userId: { $exists: false } }).sort({ createdAt: -1 }).limit(20).lean()
            : Promise.resolve([]),
          isAdmin
            ? UserModel.find().sort({ createdAt: -1 }).limit(100).lean()
            : Promise.resolve([]),
          isAdmin
            ? InstructorModel.find({ userId: { $exists: true } })
                .sort({ updatedAt: -1 })
                .limit(50)
                .lean()
            : Promise.resolve([]),
        ]);

      userCount = uCount;
      enrollmentCount = eCount;
      certificateCount = certCount;
      inquiries = inquiryDocs.map((m) => ({
        id: String(m._id),
        name: m.name,
        email: m.email,
        topic: m.topic,
        message: m.message,
        createdAt: new Date(m.createdAt).toISOString(),
      }));
      users = userDocs.map((u) => ({
        id: String(u._id),
        email: u.email,
        name: u.name,
        role: u.role,
        isActive: u.isActive,
        onboardingCompleted: u.onboardingCompleted,
        createdAt: new Date(u.createdAt).toISOString(),
      }));
      instructorApplications = instructorAppDocs.map((app) => ({
        id: String(app._id),
        name: app.name,
        email: app.email ?? "",
        role: app.role,
        city: app.city,
        specialty: app.specialty,
        categorySlug: app.categorySlug,
        bio: app.bio,
        sampleVideoUrl: app.sampleVideoUrl ?? "",
        approvalStatus: app.approvalStatus ?? "APPROVED",
        reviewNotes: app.reviewNotes ?? "",
      }));
    } catch {
      dbConnected = false;
    }
  }

  const stats: AdminOverviewStats = {
    categories: categories.length,
    courses: courses.length,
    publishedCourses: courses.filter((c) => c.status === "PUBLISHED").length,
    videoLessons,
    users: userCount,
    enrollments: enrollmentCount,
    certificates: certificateCount,
    liveClasses: liveClasses.length,
  };

  return {
    dbConnected,
    stats,
    categories,
    courses,
    liveClasses,
    users,
    inquiries,
    instructorApplications,
  };
}
