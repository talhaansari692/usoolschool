import { NextRequest, NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/auth/session";
import { verifySameOrigin, jsonError } from "@/lib/security/http";

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return jsonError("Invalid request origin.", 403);
  }
  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}
