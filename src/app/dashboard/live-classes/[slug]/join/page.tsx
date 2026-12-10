import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { DashboardHeading } from "@/components/dashboard/learning-panels";
import { Button } from "@/components/ui/button";
import { getDashboardUser } from "@/lib/dashboard/learning";
import { liveClassMeetingSchema } from "@/lib/admin/schemas";
import { LiveClassModel } from "@/lib/db/models/engagement";
import { connectToDatabase } from "@/lib/db/mongoose";
import { formatLiveClassDate, getLiveClassWindow, liveClassHref } from "@/lib/live-classes/schedule";

export const metadata: Metadata = { title: "Join Live Class" };

export default async function JoinLiveClassPage({ params }: { params: Promise<{ slug: string }> }) {
  const [user, { slug }] = await Promise.all([getDashboardUser(), params]);
  await connectToDatabase();
  const session = await LiveClassModel.findOne({
    slug,
    registrations: { $elemMatch: { userId: user.id, registeredAt: { $exists: true } } },
  }, "titleEn startsAt durationMin status meetingUrl").lean();

  let message = "Reserve a seat from Live Classes to join this session.";
  if (session) {
    const now = new Date();
    const { opensAt, endsAt } = getLiveClassWindow(session.startsAt, session.durationMin);
    const meeting = liveClassMeetingSchema.safeParse(session.meetingUrl);
    if (session.status === "CANCELLED") message = "The instructor cancelled this class.";
    else if (session.status === "ENDED" || endsAt <= now) message = "This class has ended.";
    else if (now < opensAt) message = `You can join from ${formatLiveClassDate(opensAt)}.`;
    else if (!meeting.success) message = "The instructor hasn’t added a meeting link yet.";
    else redirect(meeting.data);
  }

  return (
    <div className="space-y-6">
      <DashboardHeading tone="gold" title={session?.titleEn ?? "Join live class"} description={message} />
      <Button variant="outline" asChild><Link href={liveClassHref(slug)}>Back to Live Classes</Link></Button>
    </div>
  );
}
