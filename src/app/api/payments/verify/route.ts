import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { guardProtectedApi } from "@/lib/auth/admin-guard";
import { EnrollmentModel } from "@/lib/db/models/engagement";
import { OrderModel } from "@/lib/db/models/order";
import { getServerEnv } from "@/lib/env";
import { jsonError } from "@/lib/security/http";

const verifyPaymentSchema = z.object({
  orderId: z.string().trim().min(3),
  paymentId: z.string().trim().optional(),
  signature: z.string().trim().optional(),
  paymentMethod: z.string().trim().max(40).optional(),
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

  const parsed = verifyPaymentSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("Invalid payment verification payload.", 400);
  }

  const order = await OrderModel.findOne({
    orderId: parsed.data.orderId,
    userId: guard.user.id,
  });

  if (!order) {
    return jsonError("Order not found.", 404);
  }

  if (order.provider === "razorpay") {
    const secret = getServerEnv().RAZORPAY_KEY_SECRET?.trim();
    if (!secret || !parsed.data.paymentId || !parsed.data.signature) {
      return jsonError("Missing Razorpay payment signature details.", 400);
    }

    const expected = createHmac("sha256", secret)
      .update(`${order.orderId}|${parsed.data.paymentId}`)
      .digest("hex");

    const sigBuf = Buffer.from(parsed.data.signature, "utf8");
    const expBuf = Buffer.from(expected, "utf8");
    if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
      order.status = "FAILED";
      await order.save();
      return jsonError("Payment signature verification failed.", 400);
    }
    order.paymentId = parsed.data.paymentId;
  } else {
    order.paymentId =
      parsed.data.paymentId || `pay_test_${randomBytes(6).toString("hex")}`;
    order.paymentMethod = parsed.data.paymentMethod || "UPI";
  }

  order.status = "PAID";
  order.paidAt = new Date();
  await order.save();

  const enrollment = await EnrollmentModel.findOneAndUpdate(
    { userId: guard.user.id, courseSlug: order.courseSlug },
    {
      $setOnInsert: {
        userId: guard.user.id,
        courseSlug: order.courseSlug,
        progressPercent: 0,
        completedLessonSlugs: [],
        enrolledAt: new Date(),
      },
    },
    { upsert: true, new: true }
  );

  return NextResponse.json({
    ok: true,
    orderId: order.orderId,
    paymentId: order.paymentId,
    enrollment: {
      courseSlug: enrollment.courseSlug,
      progressPercent: enrollment.progressPercent,
      completedLessonSlugs: enrollment.completedLessonSlugs,
      enrolledAt: new Date(enrollment.enrolledAt).toISOString(),
    },
  });
}
