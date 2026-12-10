import { z } from "zod";
import { CATEGORY_ICONS, CATEGORY_TYPES } from "@/lib/db/models/category";

export function slugifyText(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

const optionalHttpUrl = z
  .string()
  .trim()
  .optional()
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "Video URL must be a valid http:// or https:// link." }
  );

export const categoryInputSchema = z.object({
  nameEn: z.string().trim().min(2, "Category name must be at least 2 characters.").max(80),
  nameHi: z.string().trim().max(120).optional(),
  slug: z.string().trim().min(2).max(80).optional(),
  type: z.enum(CATEGORY_TYPES).default("GENERAL"),
  typeLabel: z.string().trim().max(60).optional(),
  description: z.string().trim().min(5, "Short description is required.").max(280),
  iconName: z.enum(CATEGORY_ICONS).default("BookOpen"),
  order: z.coerce.number().int().min(0).max(999).default(10),
  isActive: z.boolean().default(true),
});

export const categoryPatchSchema = categoryInputSchema.partial();

export const lessonInputSchema = z.object({
  slug: z.string().trim().min(1).max(100).optional(),
  titleEn: z.string().trim().min(2, "Lesson title is required.").max(140),
  titleHi: z.string().trim().max(160).optional(),
  type: z.enum(["VIDEO", "ARTICLE", "PDF", "QUIZ", "ASSIGNMENT"]).default("VIDEO"),
  order: z.coerce.number().int().min(1).default(1),
  durationMin: z.coerce.number().int().min(1).max(600).default(10),
  isFreePreview: z.boolean().default(false),
  summaryEn: z.string().trim().min(2, "Lesson summary is required.").max(400),
  videoUrl: optionalHttpUrl,
  articleBody: z.string().trim().max(10000).optional(),
});

export const moduleInputSchema = z.object({
  titleEn: z.string().trim().min(2, "Module title is required.").max(140),
  titleHi: z.string().trim().max(160).optional(),
  order: z.coerce.number().int().min(1).default(1),
  unlockAfterDays: z.coerce.number().int().min(0).default(0),
  lessons: z.array(lessonInputSchema).default([]),
});

export const courseInputSchema = z.object({
  slug: z.string().trim().min(2).max(100).optional(),
  titleEn: z.string().trim().min(3, "Course title is required.").max(140),
  titleHi: z.string().trim().max(160).optional(),
  subtitleEn: z.string().trim().min(5, "Subtitle is required.").max(280),
  descriptionEn: z.string().trim().min(10, "Description is required.").max(4000),
  categorySlug: z.string().trim().min(2, "Category is required."),
  categoryNameEn: z.string().trim().min(2).optional(),
  tags: z.array(z.string().trim()).default([]),
  level: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]).default("BEGINNER"),
  language: z.enum(["EN", "HI"]).default("EN"),
  priceRupees: z.coerce.number().min(0).max(500000).default(0),
  status: z.enum(["DRAFT", "PENDING_REVIEW", "PUBLISHED", "ARCHIVED"]).default("PUBLISHED"),
  instructorName: z.string().trim().min(2).max(80).default("Usool Faculty"),
  instructorRole: z.string().trim().min(2).max(100).default("Subject Expert"),
  instructorBio: z
    .string()
    .trim()
    .min(5)
    .max(500)
    .default("Practitioner and educator teaching clear, practical concepts."),
  thumbnailAlt: z.string().trim().max(200).optional(),
  outcomes: z.array(z.string().trim().min(2)).default([]),
  modules: z.array(moduleInputSchema).default([]),
});

export const coursePatchSchema = courseInputSchema.partial();

export const instructorApplicationSchema = z.object({
  name: z.string().trim().min(2, "Full name is required.").max(80),
  role: z.string().trim().min(2, "Your title or role is required.").max(100),
  city: z.string().trim().min(2, "City is required.").max(80),
  specialty: z.string().trim().min(3, "Specialty is required.").max(140),
  categorySlug: z.string().trim().min(2, "Primary category is required."),
  bio: z.string().trim().min(15, "Short bio (15+ chars) is required.").max(600),
  photoUrl: optionalHttpUrl,
  sampleVideoUrl: optionalHttpUrl,
});

export const courseReviewSchema = z.object({
  decision: z.enum(["APPROVE", "REJECT"]),
  reviewNotes: z.string().trim().max(500).optional(),
});

export const liveClassMeetingSchema = z.string().trim().max(1000).refine((value) => {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}, "Enter an HTTPS meeting link.");

export const liveClassInputSchema = z.object({
  slug: z.string().trim().min(2).max(100).optional(),
  titleEn: z.string().trim().min(4, "Session title is required.").max(160),
  description: z.string().trim().min(5, "Description is required.").max(600),
  hostName: z.string().trim().min(2).max(80),
  hostRole: z.string().trim().min(2).max(100),
  startsAtIso: z.iso.datetime({ offset: true }),
  durationMin: z.coerce.number().int().min(15).max(360).default(60),
  capacity: z.coerce.number().int().min(5).max(5000).default(100),
  priceRupees: z.coerce.number().min(0).max(100000).refine((value) => value === 0 || value >= 1, "Paid classes must cost at least ₹1.").default(0),
  meetingUrl: liveClassMeetingSchema,
  topicTag: z.string().trim().min(2).max(60),
});

export const userAdminPatchSchema = z.object({
  userId: z.string().trim().min(1),
  role: z.enum(["LEARNER", "INSTRUCTOR", "ADMIN"]).optional(),
  isActive: z.boolean().optional(),
});

export interface NormalizedLessonItem {
  slug: string;
  titleEn: string;
  titleHi?: string;
  type: "VIDEO" | "ARTICLE" | "PDF" | "QUIZ" | "ASSIGNMENT";
  order: number;
  durationMin: number;
  isFreePreview: boolean;
  summaryEn: string;
  videoUrl?: string;
  articleBody?: string;
}

export interface NormalizedModuleItem {
  titleEn: string;
  titleHi?: string;
  order: number;
  unlockAfterDays: number;
  lessons: NormalizedLessonItem[];
}

export function normalizeModules(
  rawModules: Array<{
    titleEn: string;
    titleHi?: string;
    order: number;
    unlockAfterDays: number;
    lessons: Array<{
      slug?: string;
      titleEn: string;
      titleHi?: string;
      type: "VIDEO" | "ARTICLE" | "PDF" | "QUIZ" | "ASSIGNMENT";
      order: number;
      durationMin: number;
      isFreePreview: boolean;
      summaryEn: string;
      videoUrl?: string;
      articleBody?: string;
    }>;
  }>
): { modules: NormalizedModuleItem[]; totalDurationMin: number } {
  const seenSlugs = new Set<string>();
  const modules: NormalizedModuleItem[] = rawModules.map((mod, mIdx) => {
    const lessons = mod.lessons.map((lesson, lIdx) => {
      const baseSlug =
        slugifyText(lesson.slug || lesson.titleEn) ||
        `lesson-${mIdx + 1}-${lIdx + 1}`;
      let uniqueSlug = baseSlug;
      let counter = 2;
      while (seenSlugs.has(uniqueSlug)) {
        uniqueSlug = `${baseSlug}-${counter++}`;
      }
      seenSlugs.add(uniqueSlug);
      return {
        slug: uniqueSlug,
        titleEn: lesson.titleEn,
        titleHi: lesson.titleHi || undefined,
        type: lesson.type,
        order: lIdx + 1,
        durationMin: lesson.durationMin,
        isFreePreview: lesson.isFreePreview,
        summaryEn: lesson.summaryEn,
        videoUrl: lesson.videoUrl || undefined,
        articleBody: lesson.articleBody || undefined,
      };
    });

    return {
      titleEn: mod.titleEn,
      titleHi: mod.titleHi || undefined,
      order: mIdx + 1,
      unlockAfterDays: mod.unlockAfterDays,
      lessons,
    };
  });

  const totalDurationMin = modules.reduce(
    (sum, mod) =>
      sum + mod.lessons.reduce((lSum, lesson) => lSum + lesson.durationMin, 0),
    0
  );

  return { modules, totalDurationMin };
}
