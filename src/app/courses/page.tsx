import type { Metadata } from "next";
import { getPublishedCourses } from "@/lib/catalog/repository";
import { CourseCatalogClient } from "@/components/public/course-catalog-client";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Courses Catalog",
  description:
    "Browse practical financial education courses on budgeting, CIBIL credit scores, loans, investing basics, salaried taxes, and MSME finance.",
};

export default async function CoursesPage() {
  const courses = await getPublishedCourses();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 max-w-2xl space-y-2">
        <Badge>Courses Catalog</Badge>
        <h1 className="font-[family-name:var(--font-heading)] text-3xl font-bold tracking-tight text-[var(--ink-primary)]">
          Learn practical money principles
        </h1>
        <p className="text-sm text-[var(--ink-muted)] sm:text-base">
          Filter by topic, difficulty, or price. All examples are tailored for
          Indian households, salaried earners, and MSMEs.
        </p>
      </div>

      <CourseCatalogClient courses={courses} />
    </div>
  );
}
