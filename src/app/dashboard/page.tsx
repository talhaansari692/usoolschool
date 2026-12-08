import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Award, BookOpen, Calendar, Flame, ShieldCheck } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import {
  getPublishedCourses,
  getUpcomingLiveClasses,
  getUserCertificates,
  getUserEnrollments,
  recommendCoursesForProfile,
} from "@/lib/catalog/repository";
import { formatRupeesFromPaise } from "@/lib/catalog/courses";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your Usool School learning workspace.",
};

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const [recommended, liveClasses, allCourses, enrollments, certificates] =
    await Promise.all([
      Promise.resolve(
        recommendCoursesForProfile(user.goals, user.literacyLevel)
      ),
      getUpcomingLiveClasses(),
      getPublishedCourses(),
      getUserEnrollments(user.id),
      getUserCertificates(user.id),
    ]);

  const enrolledCards = enrollments
    .map((enrollment) => {
      const course = allCourses.find((c) => c.slug === enrollment.courseSlug);
      if (!course) return null;
      const totalLessons = course.modules.reduce(
        (sum, mod) => sum + mod.lessons.length,
        0
      );
      const completedLessons = enrollment.completedLessonSlugs.length;
      const nextLesson = course.modules
        .flatMap((m) => m.lessons)
        .find((l) => !enrollment.completedLessonSlugs.includes(l.slug));
      return { enrollment, course, totalLessons, completedLessons, nextLesson };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const completedCoursesCount = enrolledCards.filter(
    (c) => c.enrollment.progressPercent === 100
  ).length;
  const totalLessonsCompleted = enrolledCards.reduce(
    (sum, c) => sum + c.completedLessons,
    0
  );
  const totalLessonsEnrolled = enrolledCards.reduce(
    (sum, c) => sum + c.totalLessons,
    0
  );

  const userInitial = (user.name || user.email || "U").trim().charAt(0).toUpperCase();

  return (
    <div>
      {/* Sunlit Dashboard Workspace Header */}
      <section className="relative overflow-hidden border-b border-[var(--border-subtle)] bg-gradient-to-br from-[#fafcf9] via-white to-[#eef7f1] dark:from-[#071510] dark:via-[#0b1915] dark:to-[#0d1f18]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 right-10 h-64 w-64 rounded-full bg-emerald-200/35 blur-3xl dark:bg-emerald-900/25"
        />
        <div className="relative mx-auto flex max-w-7xl flex-col justify-between gap-5 px-4 py-8 sm:flex-row sm:items-center sm:px-6 sm:py-10 lg:px-8">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-700 to-emerald-900 font-[family-name:var(--font-heading)] text-xl font-extrabold text-white shadow-sm">
              {userInitial}
            </div>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge>{user.role}</Badge>
                {user.literacyLevel && (
                  <Badge variant="outline" className="capitalize">
                    {user.literacyLevel.toLowerCase()} track
                  </Badge>
                )}
                <Badge variant="warning" className="gap-1">
                  <Flame className="h-3 w-3" aria-hidden="true" />
                  {user.currentStreak} day streak
                </Badge>
              </div>
              <h1 className="font-[family-name:var(--font-heading)] text-2xl font-extrabold tracking-tight text-emerald-950 sm:text-3xl dark:text-white">
                Welcome back,{" "}
                <span className="text-orange-600 dark:text-amber-400">
                  {user.name || user.email}
                </span>
              </h1>
              <p className="text-sm text-[var(--ink-secondary)]">
                {user.city ? `${user.city} · ` : ""}
                {user.occupation || (user.accountIntent === "INSTRUCTOR" ? "Instructor Track" : "Learner")} · Preferred language:{" "}
                {user.preferredLanguage === "HI" ? "हिन्दी" : "English"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!user.onboardingCompleted && (
              <Button size="sm" className="rounded-full" asChild>
                <Link
                  href={
                    user.accountIntent === "INSTRUCTOR"
                      ? "/become-instructor"
                      : "/onboarding"
                  }
                >
                  {user.accountIntent === "INSTRUCTOR"
                    ? "Complete Instructor Onboarding"
                    : "Resume onboarding"}
                </Link>
              </Button>
            )}
            {user.role === "LEARNER" && (
              <Button size="sm" variant="accent" className="rounded-full" asChild>
                <Link href="/become-instructor">Teach on Usool School</Link>
              </Button>
            )}
            {(user.role === "INSTRUCTOR" || user.role === "ADMIN") && (
              <Button size="sm" variant="secondary" className="rounded-full" asChild>
                <Link href="/instructor">Instructor workspace</Link>
              </Button>
            )}
            {user.role === "ADMIN" && (
              <Button size="sm" variant="secondary" className="rounded-full" asChild>
                <Link href="/admin">Admin console</Link>
              </Button>
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        {/* Pastel Bento KPI Strip */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="glass-bento border-emerald-200/80 bg-gradient-to-br from-emerald-50/95 to-teal-50/80 dark:border-emerald-800/60 dark:from-emerald-950/50 dark:to-teal-950/40">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardDescription className="font-semibold text-emerald-900 dark:text-emerald-200">
                Enrolled courses
              </CardDescription>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-700 text-white">
                <BookOpen className="h-4 w-4" aria-hidden="true" />
              </span>
            </CardHeader>
            <CardContent>
              <p className="font-[family-name:var(--font-heading)] text-2xl font-extrabold text-emerald-950 dark:text-white">
                {enrolledCards.length}
              </p>
              <p className="text-xs text-emerald-800/80 dark:text-emerald-300/80">
                {completedCoursesCount} completed
              </p>
            </CardContent>
          </Card>

          <Card className="glass-bento border-amber-200/80 bg-gradient-to-br from-amber-50/95 to-orange-50/80 dark:border-amber-800/60 dark:from-amber-950/45 dark:to-orange-950/35">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardDescription className="font-semibold text-amber-950 dark:text-amber-200">
                Lessons progress
              </CardDescription>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-orange-600 text-white">
                <Flame className="h-4 w-4" aria-hidden="true" />
              </span>
            </CardHeader>
            <CardContent>
              <p className="font-[family-name:var(--font-heading)] text-2xl font-extrabold text-amber-950 dark:text-white">
                {totalLessonsCompleted} / {totalLessonsEnrolled}
              </p>
              <p className="text-xs text-amber-900/80 dark:text-amber-300/80">
                {user.currentStreak} day learning streak
              </p>
            </CardContent>
          </Card>

          <Card className="glass-bento border-sky-200/80 bg-gradient-to-br from-sky-50/95 to-blue-50/80 dark:border-sky-800/60 dark:from-sky-950/45 dark:to-blue-950/35">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardDescription className="font-semibold text-sky-950 dark:text-sky-200">
                Earned certificates
              </CardDescription>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-600 text-white">
                <Award className="h-4 w-4" aria-hidden="true" />
              </span>
            </CardHeader>
            <CardContent>
              <p className="font-[family-name:var(--font-heading)] text-2xl font-extrabold text-sky-950 dark:text-white">
                {certificates.length}
              </p>
              <p className="text-xs text-sky-900/80 dark:text-sky-300/80">
                QR-verified credentials
              </p>
            </CardContent>
          </Card>

          <Card className="glass-bento border-violet-200/80 bg-gradient-to-br from-violet-50/95 to-purple-50/80 dark:border-violet-800/60 dark:from-violet-950/45 dark:to-purple-950/35">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardDescription className="font-semibold text-violet-950 dark:text-violet-200">
                Upcoming live sessions
              </CardDescription>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-600 text-white">
                <Calendar className="h-4 w-4" aria-hidden="true" />
              </span>
            </CardHeader>
            <CardContent>
              <p className="font-[family-name:var(--font-heading)] text-2xl font-extrabold text-violet-950 dark:text-white">
                {liveClasses.length}
              </p>
              <Link
                href="/live-classes"
                className="text-xs font-semibold text-violet-800 hover:underline dark:text-violet-300"
              >
                View schedule →
              </Link>
            </CardContent>
          </Card>
        </div>

        {enrolledCards.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-[family-name:var(--font-heading)] text-xl font-bold text-[var(--ink-primary)]">
              Your course progress ({enrolledCards.length})
            </h2>
            <div className="grid gap-6 md:grid-cols-3">
              {enrolledCards.map(
                ({ enrollment, course, totalLessons, completedLessons, nextLesson }) => (
                  <Card key={course.slug} className="glass-bento flex flex-col justify-between overflow-hidden">
                    <div
                      aria-hidden="true"
                      className="h-1.5 w-full bg-gradient-to-r from-emerald-700 via-emerald-500 to-orange-500"
                    />
                    <CardHeader>
                      <div className="flex items-center justify-between gap-2">
                        <Badge>{course.categoryNameEn}</Badge>
                        <Badge variant={enrollment.progressPercent === 100 ? "success" : "outline"}>
                          {enrollment.progressPercent}%
                        </Badge>
                      </div>
                      <CardTitle className="mt-2">{course.titleEn}</CardTitle>
                      <CardDescription>
                        {completedLessons} of {totalLessons} lessons completed
                        {nextLesson ? ` · Next: ${nextLesson.titleEn}` : " · All lessons done"}
                      </CardDescription>
                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-surface-muted)]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-emerald-700 to-orange-500 transition-all"
                          style={{ width: `${enrollment.progressPercent}%` }}
                        />
                      </div>
                    </CardHeader>
                    <CardContent>
                      <Button size="sm" className="w-full rounded-full" asChild>
                        <Link href={`/courses/${course.slug}`}>
                          <BookOpen className="h-4 w-4" aria-hidden="true" />
                          {enrollment.progressPercent === 100
                            ? "Review course"
                            : "Continue lessons"}
                        </Link>
                      </Button>
                    </CardContent>
                  </Card>
                )
              )}
            </div>
          </section>
        )}

        {certificates.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-[family-name:var(--font-heading)] text-xl font-bold text-[var(--ink-primary)]">
              Your verified certificates
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {certificates.map((cert) => (
                <Card key={cert.certificateId} className="glass-bento">
                  <CardHeader className="space-y-1">
                    <Badge variant="success" className="w-fit">
                      {cert.certificateId}
                    </Badge>
                    <CardTitle className="text-base">{cert.courseTitle}</CardTitle>
                    <CardDescription>
                      Issued {new Date(cert.issuedAt).toLocaleDateString("en-IN")}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button size="sm" variant="outline" className="w-full rounded-full" asChild>
                      <Link href={`/verify/${cert.certificateId}`}>
                        <Award className="h-4 w-4" aria-hidden="true" />
                        Open verified link
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        )}

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-[family-name:var(--font-heading)] text-xl font-bold text-[var(--ink-primary)]">
              Recommended for you
            </h2>
            <Link
              href="/courses"
              className="text-sm font-semibold text-[var(--primary)] hover:underline"
            >
              All courses →
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {recommended.map((course) => (
              <Card key={course.slug} className="glass-bento flex flex-col justify-between overflow-hidden">
                <div
                  aria-hidden="true"
                  className="h-1.5 w-full bg-gradient-to-r from-emerald-700 via-emerald-500 to-orange-500"
                />
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <Badge>{course.categoryNameEn}</Badge>
                    <Badge variant={course.isFree ? "success" : "outline"}>
                      {formatRupeesFromPaise(course.pricePaise)}
                    </Badge>
                  </div>
                  <CardTitle className="mt-2">{course.titleEn}</CardTitle>
                  <CardDescription>{course.subtitleEn}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button size="sm" variant="outline" className="w-full rounded-full" asChild>
                    <Link href={`/courses/${course.slug}`}>
                      <BookOpen className="h-4 w-4" aria-hidden="true" />
                      Open course
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <div className="flex items-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs text-[var(--ink-muted)]">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--primary)]" aria-hidden="true" />
          <span>
            Authenticated session active for <strong>{user.email}</strong> (Role:{" "}
            {user.role}).
          </span>
        </div>
      </div>
    </div>
  );
}
