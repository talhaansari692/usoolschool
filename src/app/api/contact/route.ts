import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/db/mongoose";
import { ContactMessageModel } from "@/lib/db/models/engagement";
import { jsonError, verifySameOrigin } from "@/lib/security/http";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(80),
  email: z.string().trim().email("Please enter a valid email address."),
  topic: z.string().trim().min(2).max(80),
  message: z.string().trim().min(10, "Please share a few details (at least 10 characters).").max(2000),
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

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Invalid form input.", 400);
  }

  if (!isDatabaseConfigured()) {
    return jsonError("Database is not configured yet.", 503);
  }

  try {
    await connectToDatabase();
    await ContactMessageModel.create({
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      topic: parsed.data.topic,
      message: parsed.data.message,
    });
    return NextResponse.json({ ok: true });
  } catch {
    return jsonError("Could not save your message right now.", 503);
  }
}
