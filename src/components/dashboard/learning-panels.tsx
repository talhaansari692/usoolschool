import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { DashboardCourse } from "@/lib/dashboard/learning";
import { EditorialMotif, type EditorialTone } from "@/components/layout/editorial-motif";

export function DashboardHeading({
  title,
  description,
  children,
  tone = "green",
}: {
  title: string;
  description?: string;
  children?: ReactNode;
  tone?: EditorialTone;
}) {
  return (
    <div data-tone={tone} className="editorial-panel relative isolate flex flex-wrap items-center justify-between gap-x-16 gap-y-4 overflow-hidden rounded-2xl border border-border-subtle p-5 sm:p-6">
      <EditorialMotif className="absolute -right-6 -bottom-6 -z-10 hidden max-w-38 opacity-35 lg:block" />
      <div className="min-w-0 space-y-1">
        <h1 className="text-balance break-words font-heading text-2xl font-bold sm:text-3xl">{title}</h1>
        {description && <p className="text-pretty text-sm text-ink-muted sm:text-base">{description}</p>}
      </div>
      {children}
    </div>
  );
}

export function CourseProgress({ course, inverse = false }: { course: DashboardCourse; inverse?: boolean }) {
  const { completedLessons, totalLessons, progress } = course;
  if (!totalLessons) return null;

  return (
    <div className="w-full space-y-2">
      <div className={cn(
        "flex flex-wrap justify-between gap-x-3 gap-y-1 text-xs font-medium tabular-nums",
        inverse ? "text-emerald-100" : "text-ink-secondary"
      )}>
        <span>{completedLessons} of {totalLessons} lessons completed</span>
        <span>{progress}%</span>
      </div>
      <progress
        value={completedLessons}
        max={totalLessons}
        aria-label={`Lessons completed in ${course.course.titleEn}`}
        className={cn(
          "block h-2 w-full appearance-none overflow-hidden rounded-full [&::-moz-progress-bar]:rounded-full [&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-value]:rounded-full",
          inverse
            ? "bg-emerald-800 [&::-moz-progress-bar]:bg-emerald-300 [&::-webkit-progress-bar]:bg-emerald-800 [&::-webkit-progress-value]:bg-emerald-300"
            : "bg-surface-muted [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:bg-surface-muted [&::-webkit-progress-value]:bg-primary"
        )}
      />
    </div>
  );
}
