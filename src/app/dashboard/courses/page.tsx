import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { CourseProgress, DashboardHeading } from "@/components/dashboard/learning-panels";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getCourseThumbnailSrc } from "@/lib/catalog/courses";
import { coursePlayerHref, getDashboardCourses, getDashboardUser } from "@/lib/dashboard/learning";

export const metadata: Metadata = { title: "My Courses" };

export default async function MyCoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ enrolled?: string | string[] }>;
}) {
  const user = await getDashboardUser();
  const [{ courses }, { enrolled }] = await Promise.all([
    getDashboardCourses(user.id),
    searchParams,
  ]);
  const newCourse = courses.find(({ course }) => course.slug === enrolled);
  const sections = [
    { id: "in-progress", title: "In progress", items: courses.filter((course) => !course.isComplete) },
    { id: "completed", title: "Completed", items: courses.filter((course) => course.isComplete) },
  ];

  return (
    <div className="space-y-7">
      <DashboardHeading tone="blue" title="My Courses" description="Pick up a lesson or revisit a completed course.">
        {courses.length > 0 && (
          <Button variant="outline" asChild><Link href="/courses">Browse courses</Link></Button>
        )}
      </DashboardHeading>
      {newCourse && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-success-border bg-success-bg p-4">
          <p className="text-pretty text-sm font-medium text-success">
            You’re enrolled in {newCourse.course.titleEn}.
          </p>
          <Button size="sm" asChild>
            <Link href={coursePlayerHref(newCourse.course, newCourse.nextLesson?.slug)}>
              {newCourse.isComplete ? "Review course" : newCourse.completedLessons ? "Continue learning" : "Start learning"}
            </Link>
          </Button>
        </div>
      )}
      {courses.length === 0 ? (
        <section className="flex flex-col items-start gap-3 rounded-2xl border border-border-subtle bg-surface p-6 sm:p-8">
          <BookOpen className="size-6 text-accent-ink" aria-hidden="true" />
          <h2 className="font-heading text-lg font-semibold">No enrolled courses yet</h2>
          <p className="text-pretty text-sm text-ink-muted">Once you enroll, your course and lesson progress will appear here.</p>
          <Button className="mt-1" asChild><Link href="/courses">Browse courses <ArrowRight className="size-4" aria-hidden="true" /></Link></Button>
        </section>
      ) : (
        sections.filter(({ items }) => items.length > 0).map(({ id, title, items }) => (
          <section key={id} aria-labelledby={id} className="space-y-3">
            <h2 id={id} className="font-heading text-lg font-semibold">{title}</h2>
            <ul className="space-y-3">
              {items.map((item) => {
                const { course, completedLessons, isComplete, nextLesson } = item;
                const action = isComplete ? "Review course" : !nextLesson ? "View course" : completedLessons ? "Continue lesson" : "Start learning";

                return (
                  <li key={course.slug} className="flex flex-wrap items-start gap-x-5 gap-y-4 rounded-2xl border border-border-subtle bg-surface p-4 sm:flex-nowrap sm:items-center sm:p-5">
                    <div className="relative hidden aspect-video w-36 shrink-0 overflow-hidden rounded-lg bg-surface-muted md:block">
                      <Image src={getCourseThumbnailSrc(course.slug, course.categorySlug)} alt="" fill sizes="144px" className="object-cover" />
                    </div>
                    <div className="min-w-0 flex-1 basis-full space-y-2.5 sm:basis-auto">
                      <div>
                        <p className="text-xs text-ink-muted">{course.categoryNameEn}</p>
                        <h3 className="mt-0.5 text-balance break-words font-heading text-base font-semibold">{course.titleEn}</h3>
                      </div>
                      {nextLesson && <p className="text-pretty text-sm text-ink-secondary">Up next · {nextLesson.titleEn}</p>}
                      {isComplete ? <Badge variant="success">All lessons completed</Badge> : <CourseProgress course={item} />}
                    </div>
                    <Button variant="secondary" asChild>
                      <Link href={coursePlayerHref(course, nextLesson?.slug)}>
                        {action}
                        <ArrowRight className="size-4" aria-hidden="true" />
                      </Link>
                    </Button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}
