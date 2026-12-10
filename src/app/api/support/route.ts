import { NextRequest, NextResponse } from "next/server";
import { guardProtectedApi } from "@/lib/auth/admin-guard";
import { ContactMessageModel } from "@/lib/db/models/engagement";
import { jsonError } from "@/lib/security/http";
import { supportRequestSchema } from "@/lib/support/requests";

export async function POST(req: NextRequest) {
  const guard = await guardProtectedApi(req, ["LEARNER", "INSTRUCTOR", "ADMIN"]);
  if (!guard.ok) return guard.response;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }

  const parsed = supportRequestSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Check your request details.", 400);
  }

  const { id, name, email } = guard.user;
  try {
    await ContactMessageModel.create({
      ...parsed.data,
      userId: id,
      name: name?.trim() || email,
      email,
    });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return jsonError("We couldn’t send your request. Please try again.", 503);
  }
}
