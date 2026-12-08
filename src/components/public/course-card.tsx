import Link from "next/link";
import { ArrowRight, BookOpen, Clock } from "lucide-react";
import {
  formatRupeesFromPaise,
  type CatalogCourse,
} from "@/lib/catalog/courses";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function CourseCard({ course }: { course: CatalogCourse }) {
  const lessonCount = course.modules.reduce(
    (sum, mod) => sum + mod.lessons.length,
    0
  );

  return (
    <div className="h-full min-w-0 w-full transition-transform duration-200 hover:-translate-y-1">
      <Card className="glass-bento group flex h-full min-w-0 w-full flex-col justify-between overflow-hidden transition-all hover:border-emerald-700/40">
        <div
          aria-hidden="true"
          className="h-1.5 w-full bg-gradient-to-r from-emerald-700 via-emerald-500 to-orange-500 opacity-90 transition-opacity group-hover:opacity-100"
        />
        <CardHeader className="min-w-0 space-y-2.5 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge className="max-w-full truncate">{course.categoryNameEn}</Badge>
            <Badge variant={course.isFree ? "success" : "outline"}>
              {formatRupeesFromPaise(course.pricePaise)}
            </Badge>
          </div>

          <CardTitle className="break-words text-lg transition-colors group-hover:text-[var(--primary)]">
            <Link href={`/courses/${course.slug}`} className="focus:outline-none">
              {course.titleEn}
            </Link>
          </CardTitle>

          <CardDescription className="line-clamp-2 break-words leading-relaxed">
            {course.subtitleEn}
          </CardDescription>
        </CardHeader>

        <CardContent className="min-w-0 px-5 pb-4 pt-0 sm:px-6">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--ink-muted)]">
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {course.totalDurationMin} mins
            </span>
            <span className="inline-flex items-center gap-1">
              <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {lessonCount} lessons
            </span>
            <span className="capitalize">{course.level.toLowerCase()}</span>
          </div>
        </CardContent>

        <CardFooter className="border-t border-[var(--border-subtle)] px-5 py-3.5 sm:px-6">
          <Link
            href={`/courses/${course.slug}`}
            className="inline-flex w-full items-center justify-between text-sm font-semibold text-[var(--primary)] hover:underline"
          >
            <span>View curriculum</span>
            <ArrowRight
              className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
