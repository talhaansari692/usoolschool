import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { guardProtectedApi } from "@/lib/auth/admin-guard";
import { jsonError } from "@/lib/security/http";
import { getAdminSupportPage, SUPPORT_PAGE_SIZE } from "@/lib/support/repository";

const pageNumber = z.coerce.number().int().min(1).max(Math.floor(Number.MAX_SAFE_INTEGER / SUPPORT_PAGE_SIZE));

export async function GET(req: NextRequest) {
  const guard = await guardProtectedApi(req, ["ADMIN"]);
  if (!guard.ok) return guard.response;

  const page = pageNumber.safeParse(req.nextUrl.searchParams.get("page") ?? "1");
  if (!page.success) return jsonError("Invalid page number.", 400);

  try {
    return NextResponse.json(await getAdminSupportPage(page.data));
  } catch {
    return jsonError("Could not load support requests. Try again.", 503);
  }
}
