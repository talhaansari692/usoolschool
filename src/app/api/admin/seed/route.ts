import { NextRequest, NextResponse } from "next/server";
import { guardProtectedApi } from "@/lib/auth/admin-guard";
import { seedDatabase } from "@/lib/db/seed";

export async function POST(req: NextRequest) {
  const guard = await guardProtectedApi(req, ["ADMIN"]);
  if (!guard.ok) return guard.response;

  try {
    await seedDatabase();
    return NextResponse.json({
      ok: true,
      message: "Default categories, courses, live classes, and admin accounts synced to MongoDB.",
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to seed database collections." },
      { status: 500 }
    );
  }
}
