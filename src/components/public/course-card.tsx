import Link from "next/link";
import Image from "next/image";
import { ArrowRight, BookOpen, Clock } from "lucide-react";
import {
  formatRupeesFromPaise,
  getCourseThumbnailSrc,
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

export interface EnrolledCourseLink {
  href: string;
  completed: boolean;
}

export function CourseCard({ course, enrollment }: { course: CatalogCourse; enrollment?: EnrolledCourseLink }) {
  const lessonCount = course.modules.reduce(
    (sum, mod) => sum + mod.lessons.length,
    0
  );

  return (
    <div className="h-full min-w-0 w-full transition-transform duration-200 hover:-translate-y-1">
      <Card className="glass-bento group flex h-full min-w-0 w-full flex-col justify-between overflow-hidden transition-all hover:border-emerald-700/40">
        <div className="relative aspect-[16/7] overflow-hidden border-b border-border-subtle bg-surface-muted">
          <Image
            src={getCourseThumbnailSrc(course.slug, course.categorySlug)}
            alt=""
            sizes="(min-width: 1280px) 385px, (min-width: 768px) 33vw, (min-width: 640px) 50vw, 100vw"
            fill
            className="object-cover transition-transform duration-200 motion-safe:group-hover:scale-105"
          />
        </div>
        <CardHeader className="min-w-0 space-y-2.5 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge className="max-w-full truncate">{course.categoryNameEn}</Badge>
            <Badge variant={enrollment || course.isFree ? "success" : "outline"}>
              {enrollment ? (enrollment.completed ? "Completed" : "Already enrolled") : formatRupeesFromPaise(course.pricePaise)}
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
            href={enrollment?.href ?? `/courses/${course.slug}`}
            className="inline-flex w-full items-center justify-between text-sm font-semibold text-[var(--primary)] hover:underline"
          >
            <span>{enrollment ? (enrollment.completed ? "Review your course" : "Complete your course") : "View curriculum"}</span>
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
