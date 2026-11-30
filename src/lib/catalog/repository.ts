import { connectToDatabase, isDatabaseConfigured } from "@/lib/db/mongoose";
import { CourseModel, type CourseLevel } from "@/lib/db/models/course";
import { LiveClassModel } from "@/lib/db/models/engagement";
import {
  SEED_COURSES,
  SEED_LIVE_CLASSES,
  type CatalogCourse,
  type CatalogLiveClass,
} from "@/lib/catalog/courses";

export interface CourseQueryOptions {
  q?: string;
  category?: string;
  level?: CourseLevel | "ALL";
  price?: "ALL" | "FREE" | "PAID";
  sort?: "popular" | "price-asc" | "price-desc" | "duration";
}

function filterAndSortCourses(
  courses: CatalogCourse[],
  options: CourseQueryOptions
): CatalogCourse[] {
  let result = [...courses];

  if (options.q && options.q.trim().length > 0) {
    const term = options.q.trim().toLowerCase();
    result = result.filter(
      (c) =>
        c.titleEn.toLowerCase().includes(term) ||
        c.subtitleEn.toLowerCase().includes(term) ||
        c.descriptionEn.toLowerCase().includes(term) ||
        c.categoryNameEn.toLowerCase().includes(term) ||
        c.tags.some((t) => t.toLowerCase().includes(term))
    );
  }

  if (options.category && options.category !== "all") {
    result = result.filter((c) => c.categorySlug === options.category);
  }

  if (options.level && options.level !== "ALL") {
    result = result.filter((c) => c.level === options.level);
  }

  if (options.price === "FREE") {
    result = result.filter((c) => c.isFree || c.pricePaise === 0);
  } else if (options.price === "PAID") {
    result = result.filter((c) => !c.isFree && c.pricePaise > 0);
  }

  switch (options.sort) {
    case "price-asc":
      result.sort((a, b) => a.pricePaise - b.pricePaise);
      break;
    case "price-desc":
      result.sort((a, b) => b.pricePaise - a.pricePaise);
      break;
    case "duration":
      result.sort((a, b) => b.totalDurationMin - a.totalDurationMin);
      break;
    default:
      break;
  }

  return result;
}

export async function getPublishedCourses(
  options: CourseQueryOptions = {}
): Promise<CatalogCourse[]> {
  if (isDatabaseConfigured()) {
    try {
      await connectToDatabase();
      const docs = await CourseModel.find({ status: "PUBLISHED" })
        .sort({ createdAt: 1 })
        .lean();

      if (docs.length > 0) {
        const mapped: CatalogCourse[] = docs.map((d) => ({
          slug: d.slug,
          titleEn: d.titleEn,
          titleHi: d.titleHi ?? d.titleEn,
          subtitleEn: d.subtitleEn,
          descriptionEn: d.descriptionEn,
          categorySlug: d.categorySlug,
          categoryNameEn: d.categoryNameEn,
          tags: d.tags,
          level: d.level,
          language: d.language,
          pricePaise: d.pricePaise,
          isFree: d.isFree,
          instructorName: d.instructorName,
          instructorRole: d.instructorRole,
          instructorBio: d.instructorBio,
          thumbnailAlt: d.thumbnailAlt,
          outcomes: d.outcomes,
          totalDurationMin: d.totalDurationMin,
          modules: d.modules,
        }));
        return filterAndSortCourses(mapped, options);
      }
    } catch {
      // Fall back gracefully when local MongoDB is not running yet
    }
  }

  return filterAndSortCourses(SEED_COURSES, options);
}

export async function getCourseBySlug(
  slug: string
): Promise<CatalogCourse | null> {
  const courses = await getPublishedCourses();
  return courses.find((c) => c.slug === slug) ?? null;
}

export async function getUpcomingLiveClasses(): Promise<CatalogLiveClass[]> {
  if (isDatabaseConfigured()) {
    try {
      await connectToDatabase();
      const docs = await LiveClassModel.find({ status: "SCHEDULED" })
        .sort({ startsAt: 1 })
        .lean();

      if (docs.length > 0) {
        return docs.map((d) => ({
          slug: d.slug,
          titleEn: d.titleEn,
          description: d.description,
          hostName: d.hostName,
          hostRole: d.hostRole,
          startsAtIso: new Date(d.startsAt).toISOString(),
          durationMin: d.durationMin,
          capacity: d.capacity,
          isFree: d.isFree,
          pricePaise: d.pricePaise,
          topicTag: d.topicTag,
        }));
      }
    } catch {
      // Fall back gracefully when local MongoDB is not running yet
    }
  }

  return SEED_LIVE_CLASSES;
}

export function recommendCoursesForProfile(
  goals: string[],
  literacyLevel?: CourseLevel
): CatalogCourse[] {
  const goalMap: Record<string, string[]> = {
    "build-budget": ["money-basics-indian-households"],
    "improve-credit": ["understanding-credit-score-and-loans"],
    "start-investing": ["investing-101-sips-ppf-and-goals"],
    "plan-taxes": ["tax-planning-for-salaried-people"],
    "msme-cashflow": ["business-finance-for-msmes"],
    "protect-family": ["insurance-made-simple"],
  };

  const matchedSlugs = new Set<string>();
  for (const goal of goals) {
    for (const slug of goalMap[goal] ?? []) {
      matchedSlugs.add(slug);
    }
  }

  const picked = SEED_COURSES.filter((c) => matchedSlugs.has(c.slug));
  if (picked.length >= 3) {
    return picked.slice(0, 3);
  }

  const levelMatches = SEED_COURSES.filter(
    (c) =>
      !matchedSlugs.has(c.slug) &&
      (!literacyLevel || c.level === literacyLevel)
  );
  const remainder = SEED_COURSES.filter(
    (c) => !matchedSlugs.has(c.slug) && !levelMatches.includes(c)
  );

  return [...picked, ...levelMatches, ...remainder].slice(0, 3);
}
