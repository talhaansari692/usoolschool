import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { guardProtectedApi } from "@/lib/auth/admin-guard";
import { getCourseBySlug } from "@/lib/catalog/repository";
import { EnrollmentModel } from "@/lib/db/models/engagement";
import { OrderModel } from "@/lib/db/models/order";
import { getServerEnv } from "@/lib/env";
import { jsonError } from "@/lib/security/http";

const createOrderSchema = z.object({
  courseSlug: z.string().trim().min(2),
});

export async function POST(req: NextRequest) {
  const guard = await guardProtectedApi(req, ["LEARNER", "INSTRUCTOR", "ADMIN"]);
  if (!guard.ok) return guard.response;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }

  const parsed = createOrderSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("Invalid course slug.", 400);
  }

  const course = await getCourseBySlug(parsed.data.courseSlug);
  if (!course) {
    return jsonError("Course not found.", 404);
  }

  if (course.isFree || course.pricePaise <= 0) {
    return jsonError("This course is free — enroll directly without payment.", 400);
  }

  const existingEnrollment = await EnrollmentModel.findOne({
    userId: guard.user.id,
    courseSlug: course.slug,
  }).lean();
  if (existingEnrollment) {
    return jsonError("You are already enrolled in this course.", 409);
  }

  const env = getServerEnv();
  const hasRazorpay = Boolean(
    env.RAZORPAY_KEY_ID &&
      env.RAZORPAY_KEY_ID.trim().length > 0 &&
      env.RAZORPAY_KEY_SECRET &&
      env.RAZORPAY_KEY_SECRET.trim().length > 0
  );

  if (hasRazorpay) {
    const authToken = Buffer.from(
      `${env.RAZORPAY_KEY_ID!.trim()}:${env.RAZORPAY_KEY_SECRET!.trim()}`
    ).toString("base64");

    const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${authToken}`,
      },
      body: JSON.stringify({
        amount: course.pricePaise,
        currency: "INR",
        receipt: `usool_${course.slug.slice(0, 24)}_${Date.now()}`,
        notes: {
          courseSlug: course.slug,
          userId: guard.user.id,
        },
      }),
    });

    const rzpData = (await rzpRes.json()) as {
      id?: string;
      amount?: number;
      currency?: string;
      error?: { description?: string };
    };

    if (!rzpRes.ok || !rzpData.id) {
      return jsonError(
        rzpData.error?.description || "Could not initialize Razorpay order.",
        502
      );
    }

    await OrderModel.create({
      orderId: rzpData.id,
      userId: guard.user.id,
      userEmail: guard.user.email,
      courseSlug: course.slug,
      courseTitle: course.titleEn,
      amountPaise: course.pricePaise,
      currency: "INR",
      provider: "razorpay",
      status: "CREATED",
    });

    return NextResponse.json({
      ok: true,
      mode: "razorpay",
      keyId: env.RAZORPAY_KEY_ID!.trim(),
      orderId: rzpData.id,
      amountPaise: course.pricePaise,
      currency: "INR",
      courseTitle: course.titleEn,
      prefill: {
        name: guard.user.name ?? "",
        email: guard.user.email,
      },
    });
  }

  // Fallback test-checkout mode when Razorpay keys are not configured yet
  const orderId = `ord_test_${randomBytes(6).toString("hex")}`;
  await OrderModel.create({
    orderId,
    userId: guard.user.id,
    userEmail: guard.user.email,
    courseSlug: course.slug,
    courseTitle: course.titleEn,
    amountPaise: course.pricePaise,
    currency: "INR",
    provider: "test-checkout",
    status: "CREATED",
  });

  return NextResponse.json({
    ok: true,
    mode: "test-checkout",
    orderId,
    amountPaise: course.pricePaise,
    currency: "INR",
    courseTitle: course.titleEn,
  });
}
