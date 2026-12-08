import { NextRequest, NextResponse } from "next/server";
import { guardProtectedApi } from "@/lib/auth/admin-guard";
import { CategoryModel } from "@/lib/db/models/category";
import { CourseModel } from "@/lib/db/models/course";
import { getAllCoursesForAdmin } from "@/lib/catalog/repository";
import { SEED_CATEGORIES } from "@/lib/catalog/courses";
import {
  courseInputSchema,
  normalizeModules,
  slugifyText,
} from "@/lib/admin/schemas";
import { jsonError } from "@/lib/security/http";

export async function GET(req: NextRequest) {
  const guard = await guardProtectedApi(req, ["ADMIN", "INSTRUCTOR"], {
    requireDb: false,
  });
  if (!guard.ok) return guard.response;

  const courses = await getAllCoursesForAdmin(
    guard.user.role === "INSTRUCTOR" ? guard.user.id : undefined
  );
  return NextResponse.json({ courses });
}

export async function POST(req: NextRequest) {
  const guard = await guardProtectedApi(req, ["ADMIN", "INSTRUCTOR"]);
  if (!guard.ok) return guard.response;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }

  const parsed = courseInputSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Invalid course data.", 400);
  }

  const slug = slugifyText(parsed.data.slug || parsed.data.titleEn);
  if (slug.length < 3) {
    return jsonError("Course slug must be at least 3 characters.", 400);
  }

  const existing = await CourseModel.findOne({ slug }).lean();
  if (existing) {
    return jsonError(`A course with slug "${slug}" already exists.`, 409);
  }

  const dbCat = await CategoryModel.findOne({
    slug: parsed.data.categorySlug,
  }).lean();
  const seedCat = SEED_CATEGORIES.find(
    (c) => c.slug === parsed.data.categorySlug
  );
  const categoryNameEn =
    parsed.data.categoryNameEn ||
    dbCat?.nameEn ||
    seedCat?.nameEn ||
    parsed.data.categorySlug;

  const pricePaise = Math.round(parsed.data.priceRupees * 100);
  const isFree = pricePaise <= 0;
  const { modules, totalDurationMin } = normalizeModules(parsed.data.modules);

  // Instructors cannot self-publish; only Admins can set PUBLISHED directly.
  const effectiveStatus =
    guard.user.role === "INSTRUCTOR"
      ? parsed.data.status === "DRAFT"
        ? "DRAFT"
        : "PENDING_REVIEW"
      : parsed.data.status;

  const created = await CourseModel.create({
    slug,
    titleEn: parsed.data.titleEn,
    titleHi: parsed.data.titleHi || parsed.data.titleEn,
    subtitleEn: parsed.data.subtitleEn,
    descriptionEn: parsed.data.descriptionEn,
    categorySlug: parsed.data.categorySlug,
    categoryNameEn,
    tags: parsed.data.tags,
    level: parsed.data.level,
    language: parsed.data.language,
    pricePaise,
    isFree,
    status: effectiveStatus,
    instructorName: parsed.data.instructorName,
    instructorRole: parsed.data.instructorRole,
    instructorBio: parsed.data.instructorBio,
    thumbnailAlt: parsed.data.thumbnailAlt || parsed.data.titleEn,
    outcomes: parsed.data.outcomes,
    modules,
    totalDurationMin,
    createdByUserId: guard.user.id,
    publishedAt: effectiveStatus === "PUBLISHED" ? new Date() : undefined,
  });

  return NextResponse.json(
    { ok: true, slug: created.slug, status: created.status },
    { status: 201 }
  );
}
