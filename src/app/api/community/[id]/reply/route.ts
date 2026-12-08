import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { guardProtectedApi } from "@/lib/auth/admin-guard";
import { CommunityPostModel } from "@/lib/db/models/community";
import { jsonError } from "@/lib/security/http";

const replySchema = z.object({
  body: z.string().trim().min(2, "Reply cannot be empty.").max(1500),
});

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const guard = await guardProtectedApi(req, ["LEARNER", "INSTRUCTOR", "ADMIN"]);
  if (!guard.ok) return guard.response;

  const { id } = await params;
  if (id.startsWith("seed-")) {
    return jsonError(
      "Create a live community post first or seed MongoDB to reply to persistent threads.",
      400
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }

  const parsed = replySchema.safeParse(rawBody);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Invalid reply.", 400);
  }

  const reply = {
    authorId: guard.user.id,
    authorName: guard.user.name || guard.user.email.split("@")[0] || "Member",
    authorRole: guard.user.role,
    body: parsed.data.body,
    createdAt: new Date(),
  };

  const updated = await CommunityPostModel.findByIdAndUpdate(
    id,
    { $push: { replies: reply } },
    { new: true }
  );

  if (!updated) {
    return jsonError("Discussion thread not found.", 404);
  }

  return NextResponse.json({
    ok: true,
    reply: {
      authorName: reply.authorName,
      authorRole: reply.authorRole,
      body: reply.body,
      createdAtIso: reply.createdAt.toISOString(),
    },
  });
}
