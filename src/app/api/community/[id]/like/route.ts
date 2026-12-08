import { NextRequest, NextResponse } from "next/server";
import { guardProtectedApi } from "@/lib/auth/admin-guard";
import { CommunityPostModel } from "@/lib/db/models/community";
import { jsonError } from "@/lib/security/http";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const guard = await guardProtectedApi(req, ["LEARNER", "INSTRUCTOR", "ADMIN"]);
  if (!guard.ok) return guard.response;

  const { id } = await params;
  if (id.startsWith("seed-")) {
    return NextResponse.json({ ok: true, likesCount: 1, seeded: true });
  }

  const post = await CommunityPostModel.findById(id);
  if (!post) {
    return jsonError("Post not found.", 404);
  }

  const alreadyLiked = post.likedByUserIds.includes(guard.user.id);
  if (alreadyLiked) {
    post.likedByUserIds = post.likedByUserIds.filter((uid) => uid !== guard.user.id);
    post.likesCount = Math.max(0, (post.likesCount || 0) - 1);
  } else {
    post.likedByUserIds.push(guard.user.id);
    post.likesCount = (post.likesCount || 0) + 1;
  }
  await post.save();

  return NextResponse.json({
    ok: true,
    likesCount: post.likesCount,
    liked: !alreadyLiked,
  });
}
