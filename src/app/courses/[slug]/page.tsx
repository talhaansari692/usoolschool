import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BookOpen, Clock, User } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { getCurrentUser } from "@/lib/auth/session";
import {
  getCourseBySlug,
  getUserCertificates,
  getUserEnrollmentForCourse,
} from "@/lib/catalog/repository";
import { CoursePlayerClient } from "@/components/public/course-player-client";
import { Badge } from "@/components/ui/badge";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const course = await getCourseBySlug(slug);
  if (!course) {
    return { title: "Course not found" };
  }
  return {
    title: course.titleEn,
    description: course.subtitleEn,
  };
}

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [course, user] = await Promise.all([
    getCourseBySlug(slug),
    getCurrentUser(),
  ]);

  if (!course) {
    notFound();
  }

  const [enrollment, certs] = user
    ? await Promise.all([
      getUserEnrollmentForCourse(user.id, course.slug),
      getUserCertificates(user.id),
    ])
    : [null, []];

  const matchingCert = certs.find((c) => c.courseSlug === course.slug) ?? null;

  const lessonCount = course.modules.reduce(
    (sum, mod) => sum + mod.lessons.length,
    0
  );

  const courseJsonLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.titleEn,
    description: course.descriptionEn,
    provider: {
      "@type": "Organization",
      name: `${BRAND.name} (${BRAND.poweredByLabel} ${BRAND.parentName})`,
    },
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(courseJsonLd) }}
      />

      <Link
        href="/courses"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--ink-muted)] hover:text-[var(--primary)]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to all courses
      </Link>

      <div className="mt-6 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>{course.categoryNameEn}</Badge>
          <Badge variant="outline" className="capitalize">
            {course.level.toLowerCase()}
          </Badge>
          <Badge variant="outline">English · हिन्दी metadata</Badge>
        </div>

        <h1 className="font-[family-name:var(--font-heading)] text-3xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-4xl">
          {course.titleEn}
        </h1>
        <p className="max-w-3xl text-base leading-relaxed text-[var(--ink-secondary)] sm:text-lg">
          {course.subtitleEn}
        </p>
        <p className="max-w-3xl text-sm leading-relaxed text-[var(--ink-muted)]">
          {course.descriptionEn}
        </p>

        <div className="flex flex-wrap items-center gap-5 pt-1 text-xs text-[var(--ink-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-4 w-4" aria-hidden="true" />
            {course.totalDurationMin} mins total
          </span>
          <span className="inline-flex items-center gap-1.5">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            {course.modules.length} modules · {lessonCount} lessons
          </span>
          <span className="inline-flex items-center gap-1.5">
            <User className="h-4 w-4" aria-hidden="true" />
            {course.instructorName}
          </span>
        </div>
      </div>

      <CoursePlayerClient
        course={course}
        isLoggedIn={Boolean(user)}
        initialEnrolled={Boolean(enrollment)}
        initialCompletedSlugs={enrollment?.completedLessonSlugs ?? []}
        initialCertificateId={matchingCert?.certificateId ?? null}
      />
    </div>
  );
}
