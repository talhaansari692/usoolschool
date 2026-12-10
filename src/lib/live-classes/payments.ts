import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { Types } from "mongoose";
import { z } from "zod";
import { liveClassMeetingSchema } from "@/lib/admin/schemas";
import { LiveClassModel, type ILiveClass, type LiveClassRegistration } from "@/lib/db/models/engagement";
import { connectToDatabase } from "@/lib/db/mongoose";
import { getServerEnv } from "@/lib/env";
import { logger } from "@/lib/logger";
import { getLiveClassReminderAt } from "./schedule";
import { hasLiveClassSeat } from "./repository";

const paymentLink = z.object({
  id: z.string().regex(/^plink_[a-zA-Z0-9]+$/),
  reference_id: z.string(),
  amount: z.number().int(),
  amount_paid: z.number().int(),
  currency: z.string(),
  status: z.enum(["created", "partially_paid", "expired", "cancelled", "paid"]),
  short_url: z.string().url().refine((value) => {
    const { protocol, hostname } = new URL(value);
    return protocol === "https:" && ["rzp.io", "razorpay.com", "pay.razorpay.com"].includes(hostname);
  }),
});
type PaymentLink = z.infer<typeof paymentLink>;
type PendingPayment = NonNullable<LiveClassRegistration["payment"]>;

export function isLiveClassPaymentConfigured() {
  const env = getServerEnv();
  return Boolean(env.RAZORPAY_KEY_ID?.trim() && env.RAZORPAY_KEY_SECRET?.trim());
}

async function razorpay(path: string, body?: object) {
  const env = getServerEnv();
  const credentials = Buffer.from(`${env.RAZORPAY_KEY_ID?.trim()}:${env.RAZORPAY_KEY_SECRET?.trim()}`).toString("base64");
  const response = await fetch(`https://api.razorpay.com/v1/payment_links${path}`, {
    method: body ? "POST" : "GET",
    headers: {
      Authorization: `Basic ${credentials}`,
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(8_000),
  });
  if (!response.ok) throw new Error(`Razorpay payment link request returned ${response.status}.`);
  return response.json();
}

function pendingFilter(payment: PendingPayment) {
  return { "payment.reference": payment.reference, registeredAt: { $exists: false } };
}

async function findPaymentLink(payment: PendingPayment) {
  if (payment.linkId) return paymentLink.parse(await razorpay(`/${encodeURIComponent(payment.linkId)}`));
  const query = new URLSearchParams({ reference_id: payment.reference });
  const result = z.object({ payment_links: z.array(paymentLink).nullable() }).parse(await razorpay(`?${query}`));
  return result.payment_links?.find((link) => link.reference_id === payment.reference);
}

export function isConfirmedLiveClassPayment(link: Pick<PaymentLink, "reference_id" | "amount" | "amount_paid" | "currency" | "status">, payment: Pick<PendingPayment, "reference" | "amountPaise">) {
  return link.reference_id === payment.reference && link.currency === "INR"
    && link.amount === payment.amountPaise && link.amount_paid === payment.amountPaise && link.status === "paid";
}

async function applyPayment(session: Pick<ILiveClass, "_id" | "startsAt">, payment: PendingPayment, link?: PaymentLink) {
  const now = new Date();
  const query = { _id: session._id, registrations: { $elemMatch: pendingFilter(payment) } };
  if (link?.reference_id === payment.reference && isConfirmedLiveClassPayment(link, payment)) {
    const reminderDueAt = getLiveClassReminderAt(session.startsAt, now);
    await LiveClassModel.updateOne(query, {
      $set: {
        "registrations.$.registeredAt": now,
        "registrations.$.confirmationDueAt": now,
        "registrations.$.payment.linkId": link.id,
        ...(reminderDueAt ? { "registrations.$.reminderDueAt": reminderDueAt } : {}),
      },
      $unset: { "registrations.$.payment.checkAt": "", "registrations.$.payment.checkoutUrl": "" },
    });
    return { status: "registered" } as const;
  }

  if ((link?.reference_id === payment.reference && ["expired", "cancelled"].includes(link.status) && link.amount_paid === 0)
    || (!link && !payment.linkId && payment.expiresAt <= now)) {
    await LiveClassModel.updateOne(query, { $pull: { registrations: pendingFilter(payment) } });
    return { status: "expired" } as const;
  }

  if (link?.status === "created" && link.reference_id === payment.reference
    && link.currency === "INR" && link.amount === payment.amountPaise && payment.expiresAt > now) {
    await LiveClassModel.updateOne(query, {
      $set: { "registrations.$.payment.linkId": link.id, "registrations.$.payment.checkoutUrl": link.short_url },
    });
    return { status: "checkout", url: link.short_url } as const;
  }
  return { status: "pending" } as const;
}

export async function beginLiveClassCheckout(slug: string, userId: string, appUrl: string) {
  if (!isLiveClassPaymentConfigured()) return { status: "unconfigured" } as const;
  const now = new Date();
  const attendee = new Types.ObjectId(userId);
  const session = await LiveClassModel.findOne({ slug }).lean();
  if (!session) return { status: "missing" } as const;
  if (session.status === "CANCELLED") return { status: "closed" } as const;
  const existing = session.registrations?.find((registration) => registration.userId.equals(attendee));
  if (existing?.registeredAt) return { status: "registered" } as const;
  if (existing?.payment) {
    const result = await applyPayment(session, existing.payment, await findPaymentLink(existing.payment));
    if (result.status !== "expired") return result;
  }
  if (session.status !== "SCHEDULED" || session.startsAt.getTime() < now.getTime() + 60_000) {
    return { status: "closed" } as const;
  }
  if (session.pricePaise < 100) return { status: "invalid-price" } as const;
  if (!liveClassMeetingSchema.safeParse(session.meetingUrl).success) return { status: "meeting-pending" } as const;

  const payment: PendingPayment = {
    reference: randomBytes(16).toString("hex"),
    amountPaise: session.pricePaise,
    expiresAt: new Date(Math.min(session.startsAt.getTime(), now.getTime() + 15 * 60_000)),
    checkAt: new Date(now.getTime() + 60_000),
  };
  const hold = await LiveClassModel.updateOne(
    {
      _id: session._id,
      status: "SCHEDULED",
      startsAt: session.startsAt,
      meetingUrl: session.meetingUrl,
      pricePaise: session.pricePaise,
      "registrations.userId": { $ne: attendee },
      $expr: hasLiveClassSeat,
    },
    { $push: { registrations: { userId: attendee, payment } } }
  );
  if (!hold.modifiedCount) return { status: "unavailable" } as const;

  try {
    const link = paymentLink.parse(await razorpay("", {
      amount: payment.amountPaise,
      currency: "INR",
      accept_partial: false,
      description: session.titleEn,
      reference_id: payment.reference,
      expire_by: Math.floor(payment.expiresAt.getTime() / 1000),
      notify: { email: false, sms: false },
      reminder_enable: false,
      callback_url: new URL("/api/live-classes/payment-return", appUrl).href,
      callback_method: "get",
    }));
    return await applyPayment(session, payment, link);
  } catch {
    // Reconcile by reference in case Razorpay created the link before a connection error.
    logger.warn("live_class.payment_pending_retry", { slug });
    return { status: "pending" } as const;
  }
}

export function verifyLiveClassCallback(params: URLSearchParams) {
  const secret = getServerEnv().RAZORPAY_KEY_SECRET?.trim();
  const reference = params.get("razorpay_payment_link_reference_id") ?? "";
  const linkId = params.get("razorpay_payment_link_id") ?? "";
  const paymentId = params.get("razorpay_payment_id") ?? "";
  const status = params.get("razorpay_payment_link_status");
  const signature = params.get("razorpay_signature") ?? "";
  if (!secret || !/^[a-f0-9]{32}$/.test(reference) || !/^plink_[a-zA-Z0-9]+$/.test(linkId)
    || !/^pay_[a-zA-Z0-9]+$/.test(paymentId) || status !== "paid" || !/^[a-f0-9]{64}$/i.test(signature)) return null;
  const expected = createHmac("sha256", secret).update(`${linkId}|${reference}|${status}|${paymentId}`).digest();
  if (!timingSafeEqual(expected, Buffer.from(signature, "hex"))) return null;
  return { reference, linkId };
}

export async function confirmLiveClassPayment(userId: string, callback: { reference: string; linkId: string }) {
  await connectToDatabase();
  const filter = { userId: new Types.ObjectId(userId), "payment.reference": callback.reference };
  const session = await LiveClassModel.findOne({ registrations: { $elemMatch: filter } }, {
    slug: 1,
    startsAt: 1,
    registrations: { $elemMatch: filter },
  }).lean();
  const registration = session?.registrations?.[0];
  if (!session || !registration?.payment) return null;
  if (registration.registeredAt) return { slug: session.slug, status: "registered" };
  if (registration.payment.linkId && registration.payment.linkId !== callback.linkId) return null;
  const link = await findPaymentLink({ ...registration.payment, linkId: callback.linkId });
  const result = await applyPayment(session, registration.payment, link);
  return { slug: session.slug, status: result.status };
}

export async function reconcileLiveClassPayments(deadline: number) {
  if (!isLiveClassPaymentConfigured()) return;
  await connectToDatabase();
  for (let attempt = 0; attempt < 20 && Date.now() < deadline; attempt += 1) {
    const now = new Date();
    const due = { "payment.checkAt": { $lte: now }, registeredAt: { $exists: false } };
    const session = await LiveClassModel.findOne({ registrations: { $elemMatch: due } }, {
      slug: 1,
      startsAt: 1,
      registrations: { $elemMatch: due },
    }).sort({ startsAt: 1 }).lean();
    const payment = session?.registrations?.[0]?.payment;
    if (!session || !payment) break;
    const claim = await LiveClassModel.updateOne(
      { _id: session._id, registrations: { $elemMatch: { ...due, ...pendingFilter(payment) } } },
      { $set: { "registrations.$.payment.checkAt": new Date(now.getTime() + 120_000) } }
    );
    if (!claim.modifiedCount) continue;
    try {
      await applyPayment(session, payment, await findPaymentLink(payment));
    } catch {
      logger.warn("live_class.payment_reconcile_retry", { slug: session.slug });
    }
  }
}
