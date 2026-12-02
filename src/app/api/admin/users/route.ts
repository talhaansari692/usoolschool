import { NextRequest, NextResponse } from "next/server";
import { guardProtectedApi } from "@/lib/auth/admin-guard";
import { UserModel } from "@/lib/db/models/user";
import { userAdminPatchSchema } from "@/lib/admin/schemas";
import { jsonError } from "@/lib/security/http";

export async function GET(req: NextRequest) {
  const guard = await guardProtectedApi(req, ["ADMIN"]);
  if (!guard.ok) return guard.response;

  const users = await UserModel.find({})
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();

  return NextResponse.json({
    users: users.map((u) => ({
      id: String(u._id),
      email: u.email,
      name: u.name,
      role: u.role,
      isActive: u.isActive,
      onboardingCompleted: u.onboardingCompleted,
      createdAt: new Date(u.createdAt).toISOString(),
    })),
  });
}

export async function PATCH(req: NextRequest) {
  const guard = await guardProtectedApi(req, ["ADMIN"]);
  if (!guard.ok) return guard.response;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }

  const parsed = userAdminPatchSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Invalid user update.", 400);
  }

  if (parsed.data.userId === guard.user.id && parsed.data.role && parsed.data.role !== "ADMIN") {
    return jsonError("You cannot remove your own ADMIN role.", 400);
  }
  if (parsed.data.userId === guard.user.id && parsed.data.isActive === false) {
    return jsonError("You cannot deactivate your own active session.", 400);
  }

  const updated = await UserModel.findByIdAndUpdate(
    parsed.data.userId,
    {
      $set: {
        ...(parsed.data.role !== undefined ? { role: parsed.data.role } : {}),
        ...(parsed.data.isActive !== undefined ? { isActive: parsed.data.isActive } : {}),
      },
    },
    { new: true }
  );

  if (!updated) {
    return jsonError("User not found.", 404);
  }

  return NextResponse.json({
    ok: true,
    user: {
      id: String(updated._id),
      email: updated.email,
      name: updated.name,
      role: updated.role,
      isActive: updated.isActive,
    },
  });
}
