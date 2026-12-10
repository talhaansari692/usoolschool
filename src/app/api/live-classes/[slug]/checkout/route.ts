import { NextRequest, NextResponse } from "next/server";
import { guardProtectedApi } from "@/lib/auth/admin-guard";
import { getServerEnv } from "@/lib/env";
import { beginLiveClassCheckout } from "@/lib/live-classes/payments";
import { jsonError } from "@/lib/security/http";

export async function POST(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const guard = await guardProtectedApi(req, ["LEARNER", "INSTRUCTOR", "ADMIN"]);
  if (!guard.ok) return guard.response;
  const { slug } = await params;
  const env = getServerEnv();
  const local = env.NODE_ENV === "development" && ["localhost", "127.0.0.1"].includes(req.nextUrl.hostname);
  try {
    const result = await beginLiveClassCheckout(slug, guard.user.id, local ? req.nextUrl.origin : env.NEXT_PUBLIC_APP_URL);
    if (result.status === "missing") return jsonError("Live class not found.", 404);
    if (result.status === "closed") return jsonError("Registration for this class is closed.", 409);
    if (result.status === "unavailable") return jsonError("No seat is available right now. Refresh the schedule for the latest availability.", 409);
    if (result.status === "unconfigured") return jsonError("Razorpay checkout is unavailable. Try again later.", 503);
    if (result.status === "invalid-price") return jsonError("The payable amount must be at least ₹1.", 400);
    if (result.status === "meeting-pending") return jsonError("Registration opens once the instructor adds the meeting link.", 409);
    return NextResponse.json(result);
  } catch {
    return jsonError("Could not open checkout. Try again shortly.", 503);
  }
}
