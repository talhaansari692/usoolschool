import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { guardProtectedApi } from "@/lib/auth/admin-guard";
import { SEED_CATEGORIES } from "@/lib/catalog/courses";
import { getCommunityPosts } from "@/lib/community/posts";
import { CategoryModel } from "@/lib/db/models/category";
import { CommunityPostModel } from "@/lib/db/models/community";
import { jsonError } from "@/lib/security/http";

const createPostSchema = z.object({
  title: z.string().trim().min(5, "Title must be at least 5 characters.").max(160),
  body: z.string().trim().min(10, "Please share a few details (10+ chars).").max(2500),
  categorySlug: z.string().trim().min(2),
  postType: z.enum(["QUESTION", "TIP", "SHOWCASE"]).default("QUESTION"),
});

export async function GET(req: NextRequest) {
  const category = req.nextUrl.searchParams.get("category") ?? "all";
  const q = req.nextUrl.searchParams.get("q") ?? "";
  const posts = await getCommunityPosts({ category, q });
  return NextResponse.json({ posts });
}

export async function POST(req: NextRequest) {
  const guard = await guardProtectedApi(req, ["LEARNER", "INSTRUCTOR", "ADMIN"]);
  if (!guard.ok) return guard.response;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }

  const parsed = createPostSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      parsed.error.issues[0]?.message ?? "Invalid community post.",
      400
    );
  }

  const dbCat = await CategoryModel.findOne({
    slug: parsed.data.categorySlug,
  }).lean();
  const seedCat = SEED_CATEGORIES.find(
    (c) => c.slug === parsed.data.categorySlug
  );
  const categoryNameEn =
    dbCat?.nameEn || seedCat?.nameEn || parsed.data.categorySlug;

  const created = await CommunityPostModel.create({
    authorId: guard.user.id,
    authorName: guard.user.name || guard.user.email.split("@")[0] || "Learner",
    authorRole: guard.user.role,
    title: parsed.data.title,
    body: parsed.data.body,
    categorySlug: parsed.data.categorySlug,
    categoryNameEn,
    postType: parsed.data.postType,
    likesCount: 0,
    likedByUserIds: [],
    replies: [],
  });

  return NextResponse.json(
    {
      ok: true,
      post: {
        id: String(created._id),
        authorName: created.authorName,
        authorRole: created.authorRole,
        title: created.title,
        body: created.body,
        categorySlug: created.categorySlug,
        categoryNameEn: created.categoryNameEn,
        postType: created.postType,
        likesCount: created.likesCount,
        replies: [],
        createdAtIso: new Date(created.createdAt).toISOString(),
      },
    },
    { status: 201 }
  );
}
