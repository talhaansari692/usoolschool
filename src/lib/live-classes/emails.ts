import { Types, type QueryFilter } from "mongoose";
import { LiveClassModel, type ILiveClass } from "@/lib/db/models/engagement";
import { UserModel } from "@/lib/db/models/user";
import { connectToDatabase } from "@/lib/db/mongoose";
import { getServerEnv } from "@/lib/env";
import { logger } from "@/lib/logger";
import { isEmailConfigured, sendLiveClassEmail } from "@/lib/providers/messaging/email";
import { formatLiveClassDate, liveClassLoginHref, LIVE_CLASS_JOIN_MINUTES } from "./schedule";

type EmailKind = "confirmation" | "reminder";
type RecipientFilter = { slug: string; userId: string };

export function liveClassEmailContent(
  kind: EmailKind,
  data: { name?: string; title: string; startsAt: Date; slug: string; appUrl: string }
) {
  const subject = kind === "confirmation" ? `Seat reserved: ${data.title}` : `Starting soon: ${data.title}`;
  const intro = kind === "confirmation" ? "Your seat is reserved" : "Your live class is starting soon";
  const href = new URL(liveClassLoginHref(data.slug), data.appUrl);
  const text = `Hi ${data.name || "there"},\n\n${intro}.\n\n${data.title}\n${formatLiveClassDate(data.startsAt)}\n\nOpen Live Classes in your dashboard: ${href}\nJoining opens ${LIVE_CLASS_JOIN_MINUTES} minutes before the start time.\n\n— Team Usool School`;
  return { subject, text };
}

async function deliverDueEmail(kind: EmailKind, recipient?: RecipientFilter) {
  const field = kind === "confirmation" ? "confirmationDueAt" : "reminderDueAt";
  const now = new Date();
  const due = { [field]: { $lte: now }, ...(recipient ? { userId: new Types.ObjectId(recipient.userId) } : {}) };
  const filter: QueryFilter<ILiveClass> = {
    status: { $in: ["SCHEDULED", "LIVE"] },
    ...(kind === "reminder"
      ? { startsAt: { $gt: now } }
      : { $expr: { $gt: [{ $add: ["$startsAt", { $multiply: ["$durationMin", 60_000] }] }, now] } }),
    ...(recipient ? { slug: recipient.slug } : {}),
    registrations: { $elemMatch: due },
  };
  const session = await LiveClassModel.findOne(filter, {
    slug: 1,
    titleEn: 1,
    startsAt: 1,
    registrations: { $elemMatch: due },
  }).sort({ startsAt: 1 }).lean();
  const registration = session?.registrations?.[0];
  if (!session || !registration) return false;

  const leaseUntil = new Date(now.getTime() + 120_000);
  const claim = await LiveClassModel.updateOne(
    { ...filter, _id: session._id, registrations: { $elemMatch: { ...due, userId: registration.userId } } },
    { $set: { [`registrations.$.${field}`]: leaseUntil } }
  );
  if (claim.modifiedCount !== 1) return true;

  try {
    const user = await UserModel.findOne({ _id: registration.userId, isActive: true }, "name email").lean();
    if (user) {
      await sendLiveClassEmail({
        to: user.email,
        ...liveClassEmailContent(kind, {
          name: user.name,
          title: session.titleEn,
          startsAt: session.startsAt,
          slug: session.slug,
          appUrl: getServerEnv().NEXT_PUBLIC_APP_URL,
        }),
        idempotencyKey: `live-${session._id}-${registration.userId}-${kind}`,
      });
    }
    await LiveClassModel.updateOne(
      { _id: session._id, registrations: { $elemMatch: { userId: registration.userId, [field]: leaseUntil } } },
      { $unset: { [`registrations.$.${field}`]: "" } }
    );
  } catch {
    // The lease expires so the next worker run can retry delivery.
    logger.warn("live_class.email_pending_retry", { kind, slug: session.slug });
  }

  return true;
}

export async function sendLiveClassConfirmation(recipient: RecipientFilter) {
  if (isEmailConfigured()) await deliverDueEmail("confirmation", recipient);
}

export async function processDueLiveClassEmails(deadline: number) {
  if (!isEmailConfigured()) return;
  await connectToDatabase();
  async function drain(kind: EmailKind) {
    for (let attempt = 0; attempt < 50 && Date.now() < deadline; attempt += 1) {
      if (!await deliverDueEmail(kind)) break;
    }
  }
  await Promise.all([drain("reminder"), drain("confirmation")]);
}
