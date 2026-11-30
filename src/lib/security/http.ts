import { NextRequest, NextResponse } from "next/server";
import { getServerEnv } from "@/lib/env";

export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return req.headers.get("x-real-ip") ?? "unknown";
}

export function verifySameOrigin(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true; // Non-browser clients / same-origin curl without Origin header
  const host = req.headers.get("host");
  const appUrl = getServerEnv().NEXT_PUBLIC_APP_URL;

  try {
    const originHost = new URL(origin).host;
    if (host && originHost === host) return true;
    if (appUrl && originHost === new URL(appUrl).host) return true;
    return false;
  } catch {
    return false;
  }
}

export function jsonError(message: string, status: number, extra?: Record<string, unknown>) {
  return NextResponse.json({ error: message, ...extra }, { status });
}
