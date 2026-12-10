import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, Clock, User } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { getCurrentUser } from "@/lib/auth/session";
import {
  getCourseBySlug,
  getUserEnrollmentForCourse,
} from "@/lib/catalog/repository";
import { CoursePlayerClient } from "@/components/public/course-player-client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EditorialMotif } from "@/components/layout/editorial-motif";
import { coursePlayerHref } from "@/lib/dashboard/learning";
import { toPublicCourse } from "@/lib/catalog/courses";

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

  const enrollment = user ? await getUserEnrollmentForCourse(user.id, course.slug) : null;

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
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(courseJsonLd) }}
      />

      <section data-tone="blue" className="editorial-panel overflow-hidden border-b border-border-subtle">
        <div className="relative isolate mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          <EditorialMotif className="absolute right-10 bottom-0 -z-10 hidden max-w-65 opacity-70 lg:block xl:max-w-73" />
          <Link
            href="/courses"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--ink-muted)] hover:text-[var(--primary)]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to all courses
          </Link>

          <div className="mt-5 space-y-4 lg:max-w-[70%]">
            <div className="flex flex-wrap items-center gap-2">
              <Badge>{course.categoryNameEn}</Badge>
              <Badge variant="outline" className="capitalize">
                {course.level.toLowerCase()}
              </Badge>
              <Badge variant="outline">English · हिन्दी metadata</Badge>
            </div>

            <h1 className="font-heading text-3xl font-extrabold leading-tight text-ink sm:text-5xl">
              {course.titleEn}
            </h1>
            <p className="max-w-3xl text-base leading-relaxed text-[var(--ink-secondary)] sm:text-lg">
              {course.subtitleEn}
            </p>
            <p className="max-w-3xl text-sm leading-relaxed text-[var(--ink-muted)]">
              {course.descriptionEn}
            </p>

            <div className="flex flex-wrap items-center gap-5 pt-1 text-xs font-medium text-[var(--ink-secondary)]">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
                {course.totalDurationMin} mins total
              </span>
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
                {course.modules.length} modules · {lessonCount} lessons
              </span>
              <span className="inline-flex items-center gap-1.5">
                <User className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
                {course.instructorName}
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {enrollment ? (
          <section aria-labelledby="enrolled-course" className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border-subtle bg-surface p-5 sm:p-6">
            <div>
              <h2 id="enrolled-course" className="text-balance font-heading text-lg font-semibold">You’re already enrolled in this course</h2>
              <p className="mt-1 text-sm text-ink-muted">Open this course in My Courses to access your lessons and progress.</p>
            </div>
            <Button asChild>
              <Link href={coursePlayerHref(course)}>
                {enrollment.progressPercent === 100 ? "Review your course" : "Complete your course"}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </section>
        ) : (
          <CoursePlayerClient
            key={course.slug}
            course={toPublicCourse(course)}
            isLoggedIn={Boolean(user)}
            initialEnrolled={false}
            initialCompletedSlugs={[]}
            initialCertificateId={null}
          />
        )}
      </div>
    </div>
  );
}
