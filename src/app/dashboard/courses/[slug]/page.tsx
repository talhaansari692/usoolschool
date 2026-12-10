import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { DashboardHeading } from "@/components/dashboard/learning-panels";
import { CoursePlayerClient } from "@/components/public/course-player-client";
import { getDashboardUser } from "@/lib/dashboard/learning";
import {
  getCourseBySlug,
  getUserCertificates,
  getUserEnrollmentForCourse,
} from "@/lib/catalog/repository";

export const metadata: Metadata = { title: "Course player" };

export default async function DashboardCoursePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lesson?: string | string[] }>;
}) {
  const [user, { slug }, { lesson }] = await Promise.all([
    getDashboardUser(),
    params,
    searchParams,
  ]);
  const [course, enrollment] = await Promise.all([
    getCourseBySlug(slug),
    getUserEnrollmentForCourse(user.id, slug),
  ]);
  if (!course) notFound();
  if (!enrollment) redirect(`/courses/${encodeURIComponent(course.slug)}`);

  const certificates = await getUserCertificates(user.id);
  const certificate = certificates.find((item) => item.courseSlug === course.slug);
  const lessonSlug = typeof lesson === "string" ? lesson : undefined;

  return (
    <div>
      <Link href="/dashboard/courses" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-accent-ink hover:underline">
        <ArrowLeft className="size-4" aria-hidden="true" /> Back to My Courses
      </Link>
      <DashboardHeading tone="blue" title={course.titleEn} />
      <CoursePlayerClient
        key={`${course.slug}:${lessonSlug ?? ""}`}
        course={course}
        isLoggedIn
        initialEnrolled
        initialCompletedSlugs={enrollment.completedLessonSlugs}
        initialCertificateId={certificate?.certificateId ?? null}
        initialLessonSlug={lessonSlug}
      />
    </div>
  );
}
