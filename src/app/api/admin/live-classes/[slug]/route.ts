import { NextRequest, NextResponse } from "next/server";
import { guardProtectedApi } from "@/lib/auth/admin-guard";
import { LiveClassModel } from "@/lib/db/models/engagement";
import { jsonError } from "@/lib/security/http";

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const guard = await guardProtectedApi(req, ["ADMIN", "INSTRUCTOR"]);
  if (!guard.ok) return guard.response;

  const { slug } = await params;
  const deleted = await LiveClassModel.findOneAndDelete({ slug });
  if (!deleted) {
    return jsonError("Live session not found.", 404);
  }
  return NextResponse.json({ ok: true });
}
