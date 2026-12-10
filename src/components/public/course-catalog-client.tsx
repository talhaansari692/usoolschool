"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { CatalogCategory, CatalogCourse } from "@/lib/catalog/courses";
import { CourseCard, type EnrolledCourseLink } from "@/components/public/course-card";
import { Button } from "@/components/ui/button";

export function CourseCatalogClient({
  courses,
  categories: availableCategories,
  initialCategory = "all",
  enrolledCourses = {},
}: {
  courses: CatalogCourse[];
  categories?: CatalogCategory[];
  initialCategory?: string;
  enrolledCourses?: Record<string, EnrolledCourseLink>;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(initialCategory || "all");
  const [level, setLevel] = useState("ALL");
  const [priceFilter, setPriceFilter] = useState<"ALL" | "FREE" | "PAID">(
    "ALL"
  );
  const [sortBy, setSortBy] = useState<"default" | "price-asc" | "duration">(
    "default"
  );

  const categories = useMemo(() => {
    const map = new Map<string, string>();
    for (const cat of availableCategories ?? []) {
      map.set(cat.slug, cat.nameEn);
    }
    for (const course of courses) {
      if (!map.has(course.categorySlug)) {
        map.set(course.categorySlug, course.categoryNameEn);
      }
    }
    return Array.from(map.entries());
  }, [availableCategories, courses]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = courses.filter((c) => {
      if (category !== "all" && c.categorySlug !== category) return false;
      if (level !== "ALL" && c.level !== level) return false;
      if (priceFilter === "FREE" && !c.isFree) return false;
      if (priceFilter === "PAID" && c.isFree) return false;
      if (!q) return true;
      return (
        c.titleEn.toLowerCase().includes(q) ||
        c.subtitleEn.toLowerCase().includes(q) ||
        c.descriptionEn.toLowerCase().includes(q) ||
        c.categoryNameEn.toLowerCase().includes(q) ||
        c.tags.some((t) => t.toLowerCase().includes(q))
      );
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.pricePaise - b.pricePaise);
    }
    if (sortBy === "duration") {
      return [...list].sort((a, b) => b.totalDurationMin - a.totalDurationMin);
    }
    return list;
  }, [courses, query, category, level, priceFilter, sortBy]);

  return (
    <div className="space-y-6">
      <div className="glass-bento grid gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Excel, AI, study skills, CIBIL, GST..."
            aria-label="Search courses"
            className="h-10 w-full rounded-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] pr-4 pl-10 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-emerald-700 focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter by category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="h-10 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--ink-primary)]"
        >
          <option value="all">All categories</option>
          {categories.map(([slug, label]) => (
            <option key={slug} value={slug}>
              {label}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by level"
          value={level}
          onChange={(e) => setLevel(e.target.value)}
          className="h-10 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--ink-primary)]"
        >
          <option value="ALL">All levels</option>
          <option value="BEGINNER">Beginner</option>
          <option value="INTERMEDIATE">Intermediate</option>
          <option value="ADVANCED">Advanced</option>
        </select>

        <select
          aria-label="Sort courses"
          value={sortBy}
          onChange={(e) =>
            setSortBy(e.target.value as "default" | "price-asc" | "duration")
          }
          className="h-10 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--ink-primary)]"
        >
          <option value="default">Recommended</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="duration">Longest curriculum</option>
        </select>

        <div className="flex flex-wrap items-center gap-2 sm:col-span-2 lg:col-span-5">
          {(["ALL", "FREE", "PAID"] as const).map((tier) => (
            <Button
              key={tier}
              type="button"
              size="sm"
              className="rounded-full"
              variant={priceFilter === tier ? "default" : "outline"}
              onClick={() => setPriceFilter(tier)}
            >
              {tier === "ALL"
                ? "All pricing"
                : tier === "FREE"
                  ? "Free courses"
                  : "Paid courses"}
            </Button>
          ))}
          <span className="ml-auto text-xs text-[var(--ink-muted)]">
            Showing {filtered.length} of {courses.length} courses
          </span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] p-10 text-center">
          <p className="text-base font-semibold text-[var(--ink-primary)]">
            No courses match your filters
          </p>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">
            Try clearing your search term or selecting all categories.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={() => {
              setQuery("");
              setCategory("all");
              setLevel("ALL");
              setPriceFilter("ALL");
            }}
          >
            Reset filters
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((course) => (
            <CourseCard key={course.slug} course={course} enrollment={enrolledCourses[course.slug]} />
          ))}
        </div>
      )}
    </div>
  );
}
