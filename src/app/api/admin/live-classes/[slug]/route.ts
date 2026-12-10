import { NextRequest, NextResponse } from "next/server";
import type { QueryFilter } from "mongoose";
import { guardProtectedApi } from "@/lib/auth/admin-guard";
import { LiveClassModel, type ILiveClass } from "@/lib/db/models/engagement";
import { jsonError } from "@/lib/security/http";
import { liveClassMeetingSchema } from "@/lib/admin/schemas";
import { z } from "zod";

const meetingUpdate = z.object({ meetingUrl: liveClassMeetingSchema });

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const guard = await guardProtectedApi(req, ["ADMIN", "INSTRUCTOR"]);
  if (!guard.ok) return guard.response;
  const { slug } = await params;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }
  const parsed = meetingUpdate.safeParse(body);
  if (!parsed.success) return jsonError("Enter an HTTPS meeting link.", 400);

  const updated = await LiveClassModel.findOneAndUpdate(
    {
      slug,
      status: { $in: ["SCHEDULED", "LIVE"] },
      ...(guard.user.role === "INSTRUCTOR" ? { createdByUserId: guard.user.id } : {}),
    },
    { $set: { meetingUrl: parsed.data.meetingUrl } }
  );
  if (!updated) return jsonError("Live class not found.", 404);
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const guard = await guardProtectedApi(req, ["ADMIN", "INSTRUCTOR"]);
  if (!guard.ok) return guard.response;

  const { slug } = await params;
  const session: QueryFilter<ILiveClass> = {
    slug,
    status: { $in: ["SCHEDULED", "LIVE"] },
    ...(guard.user.role === "INSTRUCTOR" ? { createdByUserId: guard.user.id } : {}),
  };
  const cancelled = await LiveClassModel.findOneAndUpdate(
    {
      ...session,
      "registrations.payment.reference": { $exists: false },
    },
    { $set: { status: "CANCELLED" } }
  );
  if (!cancelled) {
    if (await LiveClassModel.exists(session)) {
      return jsonError("This class has paid bookings or open checkouts. Contact platform support before cancelling it.", 409);
    }
    return jsonError("Live session not found.", 404);
  }
  return NextResponse.json({ ok: true });
}
