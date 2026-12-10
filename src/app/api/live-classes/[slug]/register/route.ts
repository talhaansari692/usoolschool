import { NextRequest, NextResponse } from "next/server";
import { guardProtectedApi } from "@/lib/auth/admin-guard";
import { sendLiveClassConfirmation } from "@/lib/live-classes/emails";
import { reserveLiveClass } from "@/lib/live-classes/repository";
import { logger } from "@/lib/logger";
import { jsonError } from "@/lib/security/http";

export async function POST(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const guard = await guardProtectedApi(req, ["LEARNER", "INSTRUCTOR", "ADMIN"]);
  if (!guard.ok) return guard.response;

  const { slug } = await params;
  try {
    const result = await reserveLiveClass(slug, guard.user.id);
    if (result === "missing") return jsonError("Live class not found.", 404);
    if (result === "closed") return jsonError("Registration for this class is closed.", 409);
    if (result === "payment-required") return jsonError("Complete Razorpay checkout to reserve a seat for this class.", 402);
    if (result === "meeting-pending") return jsonError("Registration opens once the instructor adds the meeting link.", 409);
    if (result === "unavailable") return jsonError("No seats are available right now. Refresh the schedule for the latest availability.", 409);

    await sendLiveClassConfirmation({ slug, userId: guard.user.id }).catch(() => {
      logger.warn("live_class.confirmation_pending_retry", { slug });
    });
    return NextResponse.json({ registered: true });
  } catch {
    return jsonError("Could not reserve your seat. Please try again.", 503);
  }
}
