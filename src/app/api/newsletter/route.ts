import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/db/mongoose";
import { NewsletterModel } from "@/lib/db/models/engagement";
import { jsonError, verifySameOrigin } from "@/lib/security/http";

const newsletterSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  locale: z.enum(["EN", "HI"]).default("EN"),
});

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return jsonError("Invalid request origin.", 403);
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }

  const parsed = newsletterSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Invalid email.", 400);
  }

  if (!isDatabaseConfigured()) {
    return jsonError("Database is not configured yet.", 503);
  }

  try {
    await connectToDatabase();
    await NewsletterModel.findOneAndUpdate(
      { email: parsed.data.email.toLowerCase() },
      { $set: { locale: parsed.data.locale } },
      { upsert: true, new: true }
    );
    return NextResponse.json({ ok: true });
  } catch {
    return jsonError("Could not subscribe right now. Please try again.", 503);
  }
}
