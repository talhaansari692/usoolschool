import { type NextRequest, NextResponse } from "next/server";
import { requireRole, type AuthenticatedUser } from "@/lib/auth/session";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/db/mongoose";
import type { UserRole } from "@/lib/db/models/user";
import { jsonError, verifySameOrigin } from "@/lib/security/http";

export type GuardResult =
  | { ok: true; user: AuthenticatedUser }
  | { ok: false; response: NextResponse };

/**
 * Enforces same-origin (for mutations), authenticated role authorization,
 * and MongoDB connectivity before handling protected API operations.
 */
export async function guardProtectedApi(
  req: NextRequest,
  allowedRoles: UserRole[],
  options: { requireDb?: boolean; checkOrigin?: boolean } = {}
): Promise<GuardResult> {
  const { requireDb = true, checkOrigin = req.method !== "GET" } = options;

  if (checkOrigin && !verifySameOrigin(req)) {
    return { ok: false, response: jsonError("Invalid request origin.", 403) };
  }

  let user: AuthenticatedUser;
  try {
    user = await requireRole(allowedRoles);
  } catch (err) {
    const code = err instanceof Error ? err.message : "UNAUTHORIZED";
    if (code === "FORBIDDEN") {
      return { ok: false, response: jsonError("Insufficient permissions.", 403) };
    }
    return { ok: false, response: jsonError("Please sign in to continue.", 401) };
  }

  if (requireDb) {
    if (!isDatabaseConfigured()) {
      return {
        ok: false,
        response: jsonError(
          "MongoDB is not configured. Set DATABASE_URL in environment variables to save changes.",
          503
        ),
      };
    }
    try {
      await connectToDatabase();
    } catch {
      return {
        ok: false,
        response: jsonError("Could not connect to MongoDB right now.", 503),
      };
    }
  }

  return { ok: true, user };
}
