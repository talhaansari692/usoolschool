import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  FileText,
  HelpCircle,
  Lock,
  PlayCircle,
  ShieldAlert,
  User,
} from "lucide-react";
import { BRAND } from "@/lib/brand";
import { formatRupeesFromPaise } from "@/lib/catalog/courses";
import { getCourseBySlug } from "@/lib/catalog/repository";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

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

function lessonIcon(type: string) {
  switch (type) {
    case "VIDEO":
      return PlayCircle;
    case "PDF":
      return FileText;
    case "QUIZ":
      return HelpCircle;
    default:
      return BookOpen;
  }
}

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const course = await getCourseBySlug(slug);
  if (!course) {
    notFound();
  }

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

      <div className="mt-6 grid gap-8 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-8">
          <div className="space-y-4">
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
            <p className="text-base leading-relaxed text-[var(--ink-secondary)] sm:text-lg">
              {course.subtitleEn}
            </p>
            <p className="text-sm leading-relaxed text-[var(--ink-muted)]">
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

          <Card>
            <CardHeader>
              <CardTitle>What you will learn</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="grid gap-3 sm:grid-cols-2">
                {course.outcomes.map((outcome) => (
                  <li
                    key={outcome}
                    className="flex items-start gap-2.5 text-sm text-[var(--ink-secondary)]"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--success)]"
                      aria-hidden="true"
                    />
                    <span>{outcome}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <h2 className="font-[family-name:var(--font-heading)] text-xl font-bold text-[var(--ink-primary)]">
              Course curriculum
            </h2>
            {course.modules.map((mod) => (
              <Card key={mod.order}>
                <CardHeader className="border-b border-[var(--border-subtle)] py-4">
                  <CardTitle className="text-base">{mod.titleEn}</CardTitle>
                </CardHeader>
                <CardContent className="divide-y divide-[var(--border-subtle)] p-0">
                  {mod.lessons.map((lesson) => {
                    const Icon = lessonIcon(lesson.type);
                    return (
                      <div
                        key={lesson.slug}
                        className="flex items-start justify-between gap-4 px-6 py-4"
                      >
                        <div className="flex items-start gap-3">
                          <Icon
                            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]"
                            aria-hidden="true"
                          />
                          <div>
                            <p className="text-sm font-medium text-[var(--ink-primary)]">
                              {lesson.titleEn}
                            </p>
                            <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                              {lesson.summaryEn}
                            </p>
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-2 text-xs text-[var(--ink-muted)]">
                          <span>{lesson.durationMin}m</span>
                          {lesson.isFreePreview ? (
                            <Badge variant="success">Preview</Badge>
                          ) : (
                            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <aside className="space-y-6 lg:col-span-4">
          <Card className="sticky top-24">
            <CardHeader className="space-y-2">
              <div className="flex items-baseline justify-between">
                <span className="font-[family-name:var(--font-heading)] text-3xl font-bold text-[var(--ink-primary)]">
                  {formatRupeesFromPaise(course.pricePaise)}
                </span>
                {!course.isFree && (
                  <span className="text-xs text-[var(--ink-muted)]">
                    GST invoice included
                  </span>
                )}
              </div>
              <p className="text-xs text-[var(--ink-muted)]">
                Self-paced access, downloadable worksheets, and completion
                certificate.
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button size="lg" className="w-full" asChild>
                <Link href="/login">
                  {course.isFree
                    ? "Sign in with Email OTP to start free"
                    : "Sign in to enroll"}
                </Link>
              </Button>

              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 text-xs">
                <p className="font-semibold text-[var(--ink-primary)]">
                  Instructor: {course.instructorName}
                </p>
                <p className="text-[var(--ink-muted)]">{course.instructorRole}</p>
                <p className="mt-2 leading-relaxed text-[var(--ink-secondary)]">
                  {course.instructorBio}
                </p>
              </div>

              <div className="flex items-start gap-2 rounded-xl border border-[var(--warning-border)] bg-[var(--warning-bg)] p-3 text-xs text-[var(--warning)]">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{BRAND.disclaimer}</span>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
