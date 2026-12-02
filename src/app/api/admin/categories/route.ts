import { NextRequest, NextResponse } from "next/server";
import { guardProtectedApi } from "@/lib/auth/admin-guard";
import { CategoryModel } from "@/lib/db/models/category";
import { getAllCategoriesForAdmin } from "@/lib/catalog/repository";
import { categoryInputSchema, slugifyText } from "@/lib/admin/schemas";
import { jsonError } from "@/lib/security/http";

export async function GET(req: NextRequest) {
  const guard = await guardProtectedApi(req, ["ADMIN", "INSTRUCTOR"], {
    requireDb: false,
  });
  if (!guard.ok) return guard.response;

  const categories = await getAllCategoriesForAdmin();
  return NextResponse.json({ categories });
}

export async function POST(req: NextRequest) {
  const guard = await guardProtectedApi(req, ["ADMIN"]);
  if (!guard.ok) return guard.response;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }

  const parsed = categoryInputSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Invalid category data.", 400);
  }

  const slug = slugifyText(parsed.data.slug || parsed.data.nameEn);
  if (slug.length < 2) {
    return jsonError("Category slug must be at least 2 characters.", 400);
  }

  const existing = await CategoryModel.findOne({ slug }).lean();
  if (existing) {
    return jsonError(`A category with slug "${slug}" already exists.`, 409);
  }

  const created = await CategoryModel.create({
    slug,
    nameEn: parsed.data.nameEn,
    nameHi: parsed.data.nameHi || undefined,
    type: parsed.data.type,
    typeLabel: parsed.data.typeLabel || undefined,
    description: parsed.data.description,
    iconName: parsed.data.iconName,
    order: parsed.data.order,
    isActive: parsed.data.isActive,
  });

  return NextResponse.json(
    {
      ok: true,
      category: {
        slug: created.slug,
        nameEn: created.nameEn,
        nameHi: created.nameHi,
        type: created.type,
        typeLabel: created.typeLabel,
        description: created.description,
        iconName: created.iconName,
        order: created.order,
        isActive: created.isActive,
      },
    },
    { status: 201 }
  );
}
