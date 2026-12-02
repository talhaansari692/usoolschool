import { NextRequest, NextResponse } from "next/server";
import { guardProtectedApi } from "@/lib/auth/admin-guard";
import { CategoryModel } from "@/lib/db/models/category";
import { CourseModel } from "@/lib/db/models/course";
import { categoryPatchSchema } from "@/lib/admin/schemas";
import { jsonError } from "@/lib/security/http";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const guard = await guardProtectedApi(req, ["ADMIN"]);
  if (!guard.ok) return guard.response;

  const { slug } = await params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }

  const parsed = categoryPatchSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Invalid category data.", 400);
  }

  const updated = await CategoryModel.findOneAndUpdate(
    { slug },
    {
      $set: {
        ...(parsed.data.nameEn !== undefined ? { nameEn: parsed.data.nameEn } : {}),
        ...(parsed.data.nameHi !== undefined ? { nameHi: parsed.data.nameHi } : {}),
        ...(parsed.data.type !== undefined ? { type: parsed.data.type } : {}),
        ...(parsed.data.typeLabel !== undefined ? { typeLabel: parsed.data.typeLabel } : {}),
        ...(parsed.data.description !== undefined ? { description: parsed.data.description } : {}),
        ...(parsed.data.iconName !== undefined ? { iconName: parsed.data.iconName } : {}),
        ...(parsed.data.order !== undefined ? { order: parsed.data.order } : {}),
        ...(parsed.data.isActive !== undefined ? { isActive: parsed.data.isActive } : {}),
      },
    },
    { new: true }
  );

  if (!updated) {
    return jsonError("Category not found.", 404);
  }

  if (parsed.data.nameEn) {
    await CourseModel.updateMany(
      { categorySlug: slug },
      { $set: { categoryNameEn: updated.nameEn } }
    );
  }

  return NextResponse.json({
    ok: true,
    category: {
      slug: updated.slug,
      nameEn: updated.nameEn,
      nameHi: updated.nameHi,
      type: updated.type,
      typeLabel: updated.typeLabel,
      description: updated.description,
      iconName: updated.iconName,
      order: updated.order,
      isActive: updated.isActive,
    },
  });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const guard = await guardProtectedApi(req, ["ADMIN"]);
  if (!guard.ok) return guard.response;

  const { slug } = await params;
  const linkedCourses = await CourseModel.countDocuments({ categorySlug: slug });
  if (linkedCourses > 0) {
    return jsonError(
      `Cannot delete "${slug}" because ${linkedCourses} course(s) use this category. Reassign or archive them first.`,
      409
    );
  }

  const deleted = await CategoryModel.findOneAndDelete({ slug });
  if (!deleted) {
    return jsonError("Category not found.", 404);
  }

  return NextResponse.json({ ok: true });
}
