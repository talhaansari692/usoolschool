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
      return { enrollment, course };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-subtle)] pb-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge>{user.role}</Badge>
            {user.literacyLevel && (
              <Badge variant="outline" className="capitalize">
                {user.literacyLevel.toLowerCase()} track
              </Badge>
            )}
          </div>
          <h1 className="font-[family-name:var(--font-heading)] text-2xl font-bold text-[var(--ink-primary)] sm:text-3xl">
            Welcome back, {user.name || user.email}
          </h1>
          <p className="text-sm text-[var(--ink-muted)]">
            {user.city ? `${user.city} · ` : ""}
            {user.occupation || "Learner"} · Preferred language:{" "}
            {user.preferredLanguage === "HI" ? "हिन्दी" : "English"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!user.onboardingCompleted && (
            <Button size="sm" asChild>
              <Link href="/onboarding">Resume onboarding</Link>
            </Button>
          )}
          {(user.role === "INSTRUCTOR" || user.role === "ADMIN") && (
            <Button size="sm" variant="secondary" asChild>
              <Link href="/instructor">Instructor workspace</Link>
            </Button>
          )}
          {user.role === "ADMIN" && (
            <Button size="sm" variant="secondary" asChild>
              <Link href="/admin">Admin console</Link>
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription>Learning streak</CardDescription>
            <Flame className="h-4 w-4 text-[var(--warning)]" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <p className="font-[family-name:var(--font-heading)] text-2xl font-bold">
              {user.currentStreak} days
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription>Earned certificates</CardDescription>
            <Award className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <p className="font-[family-name:var(--font-heading)] text-2xl font-bold">
              {certificates.length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription>Upcoming live sessions</CardDescription>
            <Calendar className="h-4 w-4 text-[var(--success)]" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <p className="font-[family-name:var(--font-heading)] text-2xl font-bold">
              {liveClasses.length}
            </p>
          </CardContent>
        </Card>
      </div>

      {enrolledCards.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-[family-name:var(--font-heading)] text-xl font-bold text-[var(--ink-primary)]">
            Continue learning ({enrolledCards.length})
          </h2>
          <div className="grid gap-6 md:grid-cols-3">
            {enrolledCards.map(({ enrollment, course }) => (
              <Card key={course.slug} className="flex flex-col justify-between">
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <Badge>{course.categoryNameEn}</Badge>
                    <Badge variant={enrollment.progressPercent === 100 ? "success" : "outline"}>
                      {enrollment.progressPercent}%
                    </Badge>
                  </div>
                  <CardTitle className="mt-2">{course.titleEn}</CardTitle>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-surface-muted)]">
                    <div
                      className="h-full rounded-full bg-[var(--primary)]"
                      style={{ width: `${enrollment.progressPercent}%` }}
                    />
                  </div>
                </CardHeader>
                <CardContent>
                  <Button size="sm" className="w-full" asChild>
                    <Link href={`/courses/${course.slug}`}>
                      <BookOpen className="h-4 w-4" aria-hidden="true" />
                      {enrollment.progressPercent === 100 ? "Review course" : "Continue lessons"}
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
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
              <Card key={cert.certificateId}>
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
                  <Button size="sm" variant="outline" className="w-full" asChild>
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
            All courses
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {recommended.map((course) => (
            <Card key={course.slug} className="flex flex-col justify-between">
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
                <Button size="sm" variant="outline" className="w-full" asChild>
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

      <div className="flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs text-[var(--ink-muted)]">
        <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--primary)]" aria-hidden="true" />
        <span>
          Authenticated session active for <strong>{user.email}</strong> (Role:{" "}
          {user.role}).
        </span>
      </div>
    </div>
  );
}
