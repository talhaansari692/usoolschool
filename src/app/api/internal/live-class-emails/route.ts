import { createHash, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { isDatabaseConfigured } from "@/lib/db/mongoose";
import { getServerEnv } from "@/lib/env";
import { isLiveClassJobConfigured, processLiveClassJobs } from "@/lib/live-classes/jobs";
import { jsonError } from "@/lib/security/http";

const digest = (value: string) => createHash("sha256").update(value).digest();

export async function POST(req: NextRequest) {
  const secret = getServerEnv().LIVE_CLASS_EMAIL_JOB_SECRET?.trim();
  if (!secret || secret.length < 32) return jsonError("Live email job is not configured.", 503);
  const presented = req.headers.get("authorization") ?? "";
  if (!timingSafeEqual(digest(presented), digest(`Bearer ${secret}`))) return jsonError("Unauthorized.", 401);
  if (!isDatabaseConfigured() || !isLiveClassJobConfigured()) return jsonError("Database or live class providers are not configured.", 503);

  await processLiveClassJobs();
  return NextResponse.json({ ok: true });
}
