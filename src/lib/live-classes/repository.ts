import { Types } from "mongoose";
import type { CatalogLiveClass } from "@/lib/catalog/courses";
import { liveClassMeetingSchema } from "@/lib/admin/schemas";
import { connectToDatabase } from "@/lib/db/mongoose";
import { LiveClassModel, type ILiveClass } from "@/lib/db/models/engagement";
import { getLiveClassReminderAt, getLiveClassWindow } from "./schedule";

export function mapPublicLiveClass(session: ILiveClass): CatalogLiveClass {
  return {
    slug: session.slug,
    titleEn: session.titleEn,
    description: session.description,
    hostName: session.hostName,
    hostRole: session.hostRole,
    startsAtIso: new Date(session.startsAt).toISOString(),
    durationMin: session.durationMin,
    capacity: session.capacity,
    isFree: session.pricePaise <= 0,
    pricePaise: session.pricePaise,
    topicTag: session.topicTag,
  };
}

export type ManagedLiveClass = CatalogLiveClass & {
  registrationCount: number;
  hasPaidReservations: boolean;
  meetingUrl?: string;
  status: ILiveClass["status"];
};

export async function getManagedLiveClasses(instructorId?: string): Promise<ManagedLiveClass[]> {
  try {
    await connectToDatabase();
    const classes = await LiveClassModel.find({
      ...(instructorId ? { createdByUserId: instructorId } : {}),
      status: { $in: ["SCHEDULED", "LIVE"] },
      startsAt: { $gte: new Date(Date.now() - 6 * 60 * 60_000) },
    }).sort({ startsAt: 1 }).lean<ILiveClass[]>();

    return classes.map((session) => ({
      ...mapPublicLiveClass(session),
      registrationCount: session.registrations?.filter((registration) => registration.registeredAt).length ?? 0,
      hasPaidReservations: session.registrations?.some((registration) => Boolean(registration.payment)) ?? false,
      meetingUrl: session.meetingUrl,
      status: session.status,
    }));
  } catch {
    return [];
  }
}

export async function getLearnerLiveClasses(userId: string) {
  await connectToDatabase();
  const now = new Date();
  const classes = await LiveClassModel.find({
    $or: [
      { status: "SCHEDULED", startsAt: { $gt: now } },
      { "registrations.userId": userId, startsAt: { $gte: new Date(now.getTime() - 24 * 60 * 60_000) } },
    ],
  }).sort({ startsAt: 1 }).lean<ILiveClass[]>();

  return classes.map((session) => {
    const reservation = session.registrations?.find((registration) => String(registration.userId) === userId);
    const registrationCount = session.registrations?.length ?? 0;
    const { opensAt, endsAt } = getLiveClassWindow(session.startsAt, session.durationMin);
    return {
      ...mapPublicLiveClass(session),
      registered: Boolean(reservation?.registeredAt),
      paymentPending: Boolean(reservation?.payment && !reservation.registeredAt),
      seatsLeft: Math.max(0, session.capacity - registrationCount),
      started: session.startsAt <= now,
      ended: session.status === "ENDED" || endsAt <= now,
      cancelled: session.status === "CANCELLED",
      hasMeeting: liveClassMeetingSchema.safeParse(session.meetingUrl).success,
      joinOpen: opensAt <= now && now < endsAt,
      opensAtIso: opensAt.toISOString(),
    };
  });
}

export const hasLiveClassSeat = { $lt: [{ $size: { $ifNull: ["$registrations", []] } }, "$capacity"] };

export async function reserveLiveClass(slug: string, userId: string) {
  const now = new Date();
  const attendee = new Types.ObjectId(userId);
  const session = await LiveClassModel.findOne({ slug }).lean();
  if (!session) return "missing";
  if (session.status === "CANCELLED") return "closed";
  if (session.registrations?.some((registration) => registration.userId.equals(attendee) && registration.registeredAt)) return "registered";
  if (session.status !== "SCHEDULED" || session.startsAt <= now) return "closed";
  if (session.pricePaise > 0) return "payment-required";
  if (!liveClassMeetingSchema.safeParse(session.meetingUrl).success) return "meeting-pending";

  // Match capacity and the attendee in the same write so concurrent requests cannot oversell a class.
  const reservation = await LiveClassModel.updateOne(
    {
      _id: session._id,
      status: "SCHEDULED",
      startsAt: session.startsAt,
      meetingUrl: session.meetingUrl,
      pricePaise: { $lte: 0 },
      "registrations.userId": { $ne: attendee },
      $expr: hasLiveClassSeat,
    },
    {
      $push: {
        registrations: {
          userId: attendee,
          registeredAt: now,
          confirmationDueAt: now,
          reminderDueAt: getLiveClassReminderAt(session.startsAt, now),
        },
      },
    }
  );
  if (reservation.modifiedCount === 1) return "registered";
  const alreadyRegistered = await LiveClassModel.exists({
    _id: session._id,
    status: { $ne: "CANCELLED" },
    registrations: { $elemMatch: { userId: attendee, registeredAt: { $exists: true } } },
  });
  return alreadyRegistered ? "registered" : "unavailable";
}
