import { NextRequest, NextResponse } from "next/server";
import { guardProtectedApi } from "@/lib/auth/admin-guard";
import { CategoryModel } from "@/lib/db/models/category";
import { CourseModel } from "@/lib/db/models/course";
import { SEED_CATEGORIES } from "@/lib/catalog/courses";
import { coursePatchSchema, normalizeModules } from "@/lib/admin/schemas";
import { jsonError } from "@/lib/security/http";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const guard = await guardProtectedApi(req, ["ADMIN", "INSTRUCTOR"]);
  if (!guard.ok) return guard.response;

  const { slug } = await params;

  const existing = await CourseModel.findOne({ slug });
  if (!existing) {
    return jsonError("Course not found.", 404);
  }

  if (
    guard.user.role === "INSTRUCTOR" &&
    String(existing.createdByUserId ?? "") !== guard.user.id
  ) {
    return jsonError("You can only edit courses you created.", 403);
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }

  const parsed = coursePatchSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Invalid course update.", 400);
  }

  const updates: Record<string, unknown> = {};
  const data = parsed.data;

  if (data.titleEn !== undefined) updates.titleEn = data.titleEn;
  if (data.titleHi !== undefined) updates.titleHi = data.titleHi;
  if (data.subtitleEn !== undefined) updates.subtitleEn = data.subtitleEn;
  if (data.descriptionEn !== undefined) updates.descriptionEn = data.descriptionEn;
  if (data.tags !== undefined) updates.tags = data.tags;
  if (data.level !== undefined) updates.level = data.level;
  if (data.language !== undefined) updates.language = data.language;
  if (data.instructorName !== undefined) updates.instructorName = data.instructorName;
  if (data.instructorRole !== undefined) updates.instructorRole = data.instructorRole;
  if (data.instructorBio !== undefined) updates.instructorBio = data.instructorBio;
  if (data.thumbnailAlt !== undefined) updates.thumbnailAlt = data.thumbnailAlt;
  if (data.outcomes !== undefined) updates.outcomes = data.outcomes;

  if (data.categorySlug !== undefined) {
    updates.categorySlug = data.categorySlug;
    const dbCat = await CategoryModel.findOne({ slug: data.categorySlug }).lean();
    const seedCat = SEED_CATEGORIES.find((c) => c.slug === data.categorySlug);
    updates.categoryNameEn =
      data.categoryNameEn ||
      dbCat?.nameEn ||
      seedCat?.nameEn ||
      data.categorySlug;
  }

  if (data.priceRupees !== undefined) {
    const pricePaise = Math.round(data.priceRupees * 100);
    updates.pricePaise = pricePaise;
    updates.isFree = pricePaise <= 0;
  }

  if (guard.user.role === "INSTRUCTOR") {
    // Any instructor edit or submission requires Admin verification before going live.
    updates.status = data.status === "DRAFT" ? "DRAFT" : "PENDING_REVIEW";
  } else if (data.status !== undefined) {
    updates.status = data.status;
    if (data.status === "PUBLISHED") {
      updates.publishedAt = new Date();
    }
  }

  if (data.modules !== undefined) {
    const { modules, totalDurationMin } = normalizeModules(data.modules);
    updates.modules = modules;
    updates.totalDurationMin = totalDurationMin;
  }

  const updated = await CourseModel.findOneAndUpdate(
    { slug },
    { $set: updates },
    { new: true }
  );

  if (!updated) {
    return jsonError("Course not found.", 404);
  }

  return NextResponse.json({
    ok: true,
    slug: updated.slug,
    status: updated.status,
  });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const guard = await guardProtectedApi(req, ["ADMIN"]);
  if (!guard.ok) return guard.response;

  const { slug } = await params;
  const deleted = await CourseModel.findOneAndDelete({ slug });
  if (!deleted) {
    return jsonError("Course not found.", 404);
  }
  return NextResponse.json({ ok: true });
}
