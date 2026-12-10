import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { sendLiveClassConfirmation } from "@/lib/live-classes/emails";
import { confirmLiveClassPayment, verifyLiveClassCallback } from "@/lib/live-classes/payments";
import { LIVE_CLASSES_PATH, liveClassLoginHref } from "@/lib/live-classes/schedule";
import { logger } from "@/lib/logger";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.redirect(new URL(liveClassLoginHref(), req.url));

  const destination = new URL(LIVE_CLASSES_PATH, req.url);
  const callback = verifyLiveClassCallback(req.nextUrl.searchParams);
  if (!callback) {
    destination.searchParams.set("payment", "unverified");
    return NextResponse.redirect(destination);
  }
  try {
    const result = await confirmLiveClassPayment(user.id, callback);
    if (result?.status === "registered") {
      destination.searchParams.set("reserved", result.slug);
      destination.hash = `class-${result.slug}`;
      await sendLiveClassConfirmation({ slug: result.slug, userId: user.id }).catch(() => {
        logger.warn("live_class.confirmation_pending_retry", { slug: result.slug });
      });
    } else {
      destination.searchParams.set("payment", "pending");
    }
  } catch {
    destination.searchParams.set("payment", "pending");
  }
  return NextResponse.redirect(destination);
}
