import { NextRequest, NextResponse } from "next/server";
import { guardProtectedApi } from "@/lib/auth/admin-guard";
import { LiveClassModel } from "@/lib/db/models/engagement";
import { getManagedLiveClasses } from "@/lib/live-classes/repository";
import { liveClassInputSchema, slugifyText } from "@/lib/admin/schemas";
import { jsonError } from "@/lib/security/http";

export async function GET(req: NextRequest) {
  const guard = await guardProtectedApi(req, ["ADMIN", "INSTRUCTOR"], {
    requireDb: false,
  });
  if (!guard.ok) return guard.response;

  const sessions = await getManagedLiveClasses(guard.user.role === "ADMIN" ? undefined : guard.user.id);
  return NextResponse.json({ sessions });
}

export async function POST(req: NextRequest) {
  const guard = await guardProtectedApi(req, ["INSTRUCTOR"]);
  if (!guard.ok) return guard.response;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }

  const parsed = liveClassInputSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Invalid session data.", 400);
  }

  const slug = slugifyText(parsed.data.slug || parsed.data.titleEn);
  if (slug.length < 3) {
    return jsonError("Session slug must be at least 3 characters.", 400);
  }

  const startsAt = new Date(parsed.data.startsAtIso);
  if (startsAt.getTime() <= Date.now()) {
    return jsonError("Choose a start time in the future.", 400);
  }

  const pricePaise = Math.round(parsed.data.priceRupees * 100);
  try {
    const created = await LiveClassModel.create({
      slug,
      titleEn: parsed.data.titleEn,
      description: parsed.data.description,
      hostName: parsed.data.hostName,
      hostRole: parsed.data.hostRole,
      startsAt,
      durationMin: parsed.data.durationMin,
      capacity: parsed.data.capacity,
      pricePaise,
      isFree: pricePaise <= 0,
      topicTag: parsed.data.topicTag,
      meetingUrl: parsed.data.meetingUrl,
      createdByUserId: guard.user.id,
      status: "SCHEDULED",
    });
    return NextResponse.json({ ok: true, slug: created.slug }, { status: 201 });
  } catch (error) {
    if (typeof error === "object" && error && "code" in error && error.code === 11000) {
      return jsonError("A live class with this title or slug already exists.", 409);
    }
    return jsonError("Could not schedule the live class.", 503);
  }
}
