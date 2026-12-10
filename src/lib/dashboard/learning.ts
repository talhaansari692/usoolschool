import { cache } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import type { CatalogCourse } from "@/lib/catalog/courses";
import {
  getPublishedCourses,
  getUpcomingLiveClasses,
  getUserEnrollments,
} from "@/lib/catalog/repository";

export const getDashboardUser = cache(async () => {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
});

export async function getDashboardCourses(userId: string) {
  const [catalog, enrollments] = await Promise.all([
    getPublishedCourses(),
    getUserEnrollments(userId),
  ]);
  const catalogBySlug = new Map(catalog.map((course) => [course.slug, course]));
  const courses = enrollments.flatMap((enrollment) => {
    const course = catalogBySlug.get(enrollment.courseSlug);
    if (!course) return [];

    const lessons = course.modules.flatMap((module) => module.lessons);
    const completed = new Set(enrollment.completedLessonSlugs);
    const completedLessons = lessons.filter((lesson) => completed.has(lesson.slug)).length;

    return [{
      course,
      completedLessons,
      totalLessons: lessons.length,
      nextLesson: lessons.find((lesson) => !completed.has(lesson.slug)),
      isComplete: lessons.length > 0 && completedLessons === lessons.length,
      progress: lessons.length ? Math.round((completedLessons / lessons.length) * 100) : 0,
    }];
  });

  return { catalog, courses };
}

export type DashboardCourse = Awaited<ReturnType<typeof getDashboardCourses>>["courses"][number];

export async function getNextDashboardSession() {
  const sessions = await getUpcomingLiveClasses();
  const now = Date.now();
  return sessions.find((session) => Date.parse(session.startsAtIso) >= now);
}

export function coursePlayerHref(course: CatalogCourse, lessonSlug?: string) {
  const path = `/dashboard/courses/${encodeURIComponent(course.slug)}`;
  const query = lessonSlug ? `?lesson=${encodeURIComponent(lessonSlug)}` : "";
  return `${path}${query}`;
}
