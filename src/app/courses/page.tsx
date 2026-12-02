import type { Metadata } from "next";
import {
  getActiveCategories,
  getPublishedCourses,
} from "@/lib/catalog/repository";
import { CourseCatalogClient } from "@/components/public/course-catalog-client";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Courses Catalog",
  description:
    "Browse courses across career skills, AI productivity, business & startups, academics, and personal finance.",
};

export default async function CoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const [{ category }, categories, courses] = await Promise.all([
    searchParams,
    getActiveCategories(),
    getPublishedCourses(),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 max-w-2xl space-y-2">
        <Badge>Courses Catalog</Badge>
        <h1 className="font-[family-name:var(--font-heading)] text-3xl font-bold tracking-tight text-[var(--ink-primary)]">
          Explore courses across every category
        </h1>
        <p className="text-sm text-[var(--ink-muted)] sm:text-base">
          Filter by category, level, or price — from career skills and study
          systems to business and everyday finance.
        </p>
      </div>

      <CourseCatalogClient
        courses={courses}
        categories={categories}
        initialCategory={category || "all"}
      />
    </div>
  );
}
