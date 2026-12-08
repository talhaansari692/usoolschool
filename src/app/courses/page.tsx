import type { Metadata } from "next";
import {
  getActiveCategories,
  getPublishedCourses,
} from "@/lib/catalog/repository";
import { CourseCatalogClient } from "@/components/public/course-catalog-client";
import { PageHeroHeader } from "@/components/layout/page-hero-header";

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
    <div>
      <PageHeroHeader
        badge="Explore Skills"
        title="Practical courses taught by"
        highlight="real Doers."
        description="Filter by skill category, experience level, or price — from home repairs and cooking to tech, business, and everyday finance."
      />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <CourseCatalogClient
          courses={courses}
          categories={categories}
          initialCategory={category || "all"}
        />
      </div>
    </div>
  );
}
