import type { Metadata } from "next";
import {
  getActiveCategories,
  getPublishedCourses,
  getUserEnrollments,
} from "@/lib/catalog/repository";
import { getCurrentUser } from "@/lib/auth/session";
import { toPublicCourse } from "@/lib/catalog/courses";
import { coursePlayerHref } from "@/lib/dashboard/learning";
import { CourseCatalogClient } from "@/components/public/course-catalog-client";
import { PageHeroHeader } from "@/components/layout/page-hero-header";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Courses Catalog",
  description:
    "Browse courses across career skills, AI productivity, business & startups, academics, and personal finance.",
};

export default async function CoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const [{ category }, categories, courses, user] = await Promise.all([
    searchParams,
    getActiveCategories(),
    getPublishedCourses(),
    getCurrentUser(),
  ]);
  const enrollments = user ? await getUserEnrollments(user.id) : [];
  const published = new Map(courses.map((course) => [course.slug, course]));
  const enrolledCourses = Object.fromEntries(enrollments.flatMap((enrollment) => {
    const course = published.get(enrollment.courseSlug);
    return course ? [[course.slug, {
      href: coursePlayerHref(course),
      completed: enrollment.progressPercent === 100,
    }]] : [];
  }));

  return (
    <div>
      <PageHeroHeader
        tone="blue"
        badge="Explore Skills"
        title="Practical courses taught by"
        highlight="real Doers."
        description="Filter by skill category, experience level, or price — from home repairs and cooking to tech, business, and everyday finance."
      />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <CourseCatalogClient
          courses={courses.map(toPublicCourse)}
          categories={categories}
          initialCategory={category || "all"}
          enrolledCourses={enrolledCourses}
        />
      </div>
    </div>
  );
}
