import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Award, BookOpen, CalendarDays, CircleCheck, ListChecks, Play } from "lucide-react";
import { formatRupeesFromPaise } from "@/lib/catalog/courses";
import {
  getUserCertificates,
  recommendCoursesForProfile,
} from "@/lib/catalog/repository";
import { coursePlayerHref, getDashboardCourses, getDashboardUser, getNextDashboardSession } from "@/lib/dashboard/learning";
import { CourseProgress, DashboardHeading } from "@/components/dashboard/learning-panels";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your Usool School learning dashboard.",
};

const sessionDate = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  timeZoneName: "short",
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
});

export default async function DashboardPage() {
  const user = await getDashboardUser();
  const [{ catalog, courses }, certificates, nextSession] = await Promise.all([
    getDashboardCourses(user.id),
    getUserCertificates(user.id),
    getNextDashboardSession(),
  ]);
  const resumable = courses.filter((course) => course.nextLesson);
  const nextCourse = resumable.find((course) => course.completedLessons > 0) ?? resumable[0];
  const nextLesson = nextCourse?.nextLesson;
  const enrolledSlugs = new Set(courses.map(({ course }) => course.slug));
  const recommendations = recommendCoursesForProfile(
    user.goals,
    user.literacyLevel,
    catalog.filter((course) => !enrolledSlugs.has(course.slug))
  );
  const firstName = user.name?.trim().split(/\s+/)[0];
  const completedCount = courses.filter((course) => course.isComplete).length;
  const lessonCount = courses.reduce((total, course) => total + course.completedLessons, 0);
  const stats = [
    { label: "Enrolled courses", value: courses.length, href: "/dashboard/courses", Icon: BookOpen, tone: "blue" },
    { label: "Lessons completed", value: lessonCount, href: "/dashboard/courses", Icon: ListChecks, tone: "green" },
    { label: "Courses completed", value: completedCount, href: completedCount ? "/dashboard/courses#completed" : "/dashboard/courses", Icon: CircleCheck, tone: "coral" },
    { label: "Certificates earned", value: certificates.length, href: "/dashboard/certificates", Icon: Award, tone: "gold" },
  ];

  return (
    <div className="space-y-7">
      <DashboardHeading
        title={firstName ? `Welcome back, ${firstName}` : "Your learning dashboard"}
        description={nextCourse ? "Pick up your next lesson and track your progress." : undefined}
      >
        {!user.onboardingCompleted && (
          <Button variant="outline" asChild>
            <Link href={user.accountIntent === "INSTRUCTOR" ? "/become-instructor" : "/onboarding"}>
              {user.accountIntent === "INSTRUCTOR" ? "Finish instructor setup" : "Finish setting up your profile"}
            </Link>
          </Button>
        )}
      </DashboardHeading>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section aria-labelledby="next-action" className="relative isolate grid min-w-0 gap-5 overflow-hidden rounded-2xl bg-[#112f27] p-5 text-white sm:grid-cols-[minmax(0,1fr)_minmax(0,40%)] sm:p-7">
          <div className="flex min-w-0 flex-col items-start justify-center gap-4">
            {nextCourse && nextLesson ? (
              <>
                <div className="space-y-2">
                  <p className="text-sm font-semibold text-emerald-300">{nextCourse.completedLessons ? "Continue learning" : "Ready to start"}</p>
                  <h2 id="next-action" className="text-balance break-words font-heading text-xl font-semibold sm:text-2xl">{nextCourse.course.titleEn}</h2>
                  <p className="text-pretty text-sm text-emerald-100"><span className="font-semibold">Up next</span> · {nextLesson.titleEn}</p>
                </div>
                <CourseProgress course={nextCourse} inverse />
                <Button variant="outline" className="border-white bg-white text-emerald-950 hover:border-emerald-200 hover:bg-emerald-100" asChild>
                  <Link href={coursePlayerHref(nextCourse.course, nextLesson.slug)}>
                    <Play className="size-4" aria-hidden="true" />
                    {nextCourse.completedLessons ? "Continue lesson" : "Start learning"}
                  </Link>
                </Button>
              </>
            ) : (
              <>
                <div className="space-y-2">
                  <h2 id="next-action" className="text-balance font-heading text-xl font-semibold sm:text-2xl">
                    {courses.some((course) => course.isComplete) ? "Find your next course" : "Find your first course"}
                  </h2>
                  <p className="text-pretty text-sm leading-relaxed text-emerald-100">
                    Explore practical skills and learn at your own pace.
                  </p>
                </div>
                <Button variant="outline" className="border-white bg-white text-emerald-950 hover:border-emerald-200 hover:bg-emerald-100" asChild>
                  <Link href="/courses">Browse courses <ArrowRight className="size-4" aria-hidden="true" /></Link>
                </Button>
              </>
            )}
          </div>
          <div aria-hidden="true" className="relative mx-auto aspect-[3/2] w-40 sm:my-auto sm:w-full">
            <Image
              src="/images/editorial-growth-steps.webp"
              alt=""
              fill
              sizes="(min-width: 1280px) 300px, (min-width: 640px) 38vw, 160px"
              className="learning-illustration object-contain"
            />
          </div>
        </section>

        <section aria-labelledby="next-live-class" data-tone="gold" className="editorial-panel flex min-w-0 flex-col items-start rounded-2xl border border-border-subtle p-5 sm:p-6">
          <span className="editorial-emphasis mb-4 grid size-10 place-items-center rounded-lg bg-surface">
            <CalendarDays className="size-5" aria-hidden="true" />
          </span>
          <h2 id="next-live-class" className="text-balance font-heading text-base font-semibold">Next live class</h2>
          {nextSession ? (
            <div className="mt-2 space-y-1 text-sm">
              <p className="text-pretty font-medium text-ink">{nextSession.titleEn}</p>
              <time dateTime={nextSession.startsAtIso} className="text-ink-muted tabular-nums">{sessionDate.format(new Date(nextSession.startsAtIso))}</time>
            </div>
          ) : (
            <p className="mt-2 text-pretty text-sm text-ink-muted">No upcoming live classes.</p>
          )}
          <Link href="/dashboard/live-classes" className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-semibold text-accent-ink hover:underline">
            View schedule <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </section>
      </div>

      <section aria-labelledby="your-progress" className="space-y-3">
        <h2 id="your-progress" className="font-heading text-lg font-semibold">Your progress</h2>
        <ul className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {stats.map(({ label, value, href, Icon, tone }) => (
            <li key={label}>
              <Link href={href} className="flex h-full items-start gap-2.5 rounded-xl border border-border-subtle bg-surface p-3 hover:border-border-strong sm:items-center sm:p-4">
                <span data-tone={tone} className="editorial-panel editorial-emphasis grid size-8 shrink-0 place-items-center rounded-lg sm:size-10">
                  <Icon className="size-4.5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <span className="block text-xl font-bold leading-tight tabular-nums">{value}</span>
                  <span className="block text-xs leading-snug text-ink-muted sm:text-sm">{label}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {recommendations.length > 0 && (
        <section aria-labelledby="dashboard-recommendations" className="space-y-3">
          <h2 id="dashboard-recommendations" className="font-heading text-lg font-semibold">Recommended for you</h2>
          <ul className="grid gap-3 sm:grid-cols-3">
            {recommendations.map((course) => (
              <li key={course.slug} className="min-w-0">
                <Link href={`/courses/${encodeURIComponent(course.slug)}`} className="flex h-full flex-col items-start gap-2 rounded-xl border border-border-subtle bg-surface p-4 hover:border-border-strong">
                  <span className="text-xs text-ink-muted">{course.categoryNameEn}</span>
                  <span className="text-pretty break-words font-semibold">{course.titleEn}</span>
                  <span className="mt-auto flex w-full items-center justify-between gap-2 text-sm font-medium text-accent-ink">
                    {course.isFree ? "Free" : formatRupeesFromPaise(course.pricePaise)}
                    <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
