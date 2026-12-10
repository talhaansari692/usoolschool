import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, Clock } from "lucide-react";
import { DashboardHeading } from "@/components/dashboard/learning-panels";
import { LiveClassRegistration } from "@/components/dashboard/live-class-registration";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatRupeesFromPaise } from "@/lib/catalog/courses";
import { getDashboardUser } from "@/lib/dashboard/learning";
import { getLearnerLiveClasses } from "@/lib/live-classes/repository";
import { isLiveClassPaymentConfigured } from "@/lib/live-classes/payments";
import { formatLiveClassDate, LIVE_CLASSES_PATH } from "@/lib/live-classes/schedule";

export const metadata: Metadata = { title: "My Live Classes" };

export default async function DashboardLiveClassesPage({
  searchParams,
}: {
  searchParams: Promise<{ reserved?: string; payment?: string }>;
}) {
  const [user, query] = await Promise.all([getDashboardUser(), searchParams]);
  const classes = await getLearnerLiveClasses(user.id).catch(() => null);
  const enrolled = classes?.find((session) => session.registered && !session.cancelled && session.slug === query.reserved);
  const paymentAvailable = isLiveClassPaymentConfigured();
  const groups = [
    { title: "My registrations", sessions: classes?.filter((session) => session.registered) ?? [] },
    { title: "Upcoming classes", sessions: classes?.filter((session) => !session.registered) ?? [] },
  ];

  return (
    <div className="space-y-6">
      <DashboardHeading tone="gold" title="Live Classes" description="Reserve a seat, find your class time and join from your dashboard." />
      {enrolled && (
        <p role="status" className="rounded-xl border border-success-border bg-success-bg p-4 text-sm font-medium text-success">
          Your seat is reserved for {enrolled.titleEn}. We’ll send the details to your account email.
        </p>
      )}
      {query.payment === "pending" && (
        <p role="status" className="rounded-xl border border-border-subtle bg-surface p-4 text-sm">
          We’re checking your payment. Your class will appear under My registrations once it’s confirmed.
          {" "}<Link href={LIVE_CLASSES_PATH} className="font-semibold text-accent-ink underline">Refresh schedule</Link>
        </p>
      )}
      {query.payment === "unverified" && (
        <p role="status" className="rounded-xl border border-border-subtle bg-surface p-4 text-sm">We couldn’t confirm the return from Razorpay. Check My registrations for the latest status.</p>
      )}
      {classes === null ? (
        <p role="alert" className="rounded-xl border border-border-subtle bg-surface p-5 text-sm text-ink-muted">We couldn’t load the live class schedule. Try again shortly.</p>
      ) : groups.map(({ title, sessions }) => (
        <section key={title} className="space-y-3">
          <h2 className="font-heading text-lg font-semibold">{title}</h2>
          {sessions.length === 0 ? (
            <p className="rounded-xl border border-border-subtle bg-surface p-5 text-sm text-ink-muted">
              {title === "My registrations" ? "Your reserved seats will appear here." : "No upcoming live classes are available right now."}
            </p>
          ) : (
            <ul className="grid gap-4 xl:grid-cols-2">
              {sessions.map((session) => (
                <li id={`class-${session.slug}`} key={session.slug} className="flex scroll-mt-5 flex-col items-start gap-3 rounded-2xl border border-border-subtle bg-surface p-5">
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="outline">{session.topicTag}</Badge>
                    {session.cancelled ? <Badge variant="warning">Cancelled</Badge>
                      : session.ended ? <Badge variant="outline">Ended</Badge>
                      : session.registered ? <Badge variant="success">Seat reserved</Badge>
                      : session.paymentPending ? <Badge variant="warning">Payment pending</Badge>
                      : <Badge>{session.isFree ? "Free" : formatRupeesFromPaise(session.pricePaise)}</Badge>}
                  </div>
                  <h3 className="text-balance font-heading text-base font-semibold">{session.titleEn}</h3>
                  <p className="text-pretty text-sm text-ink-secondary">{session.description}</p>
                  <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-ink-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays className="size-4" aria-hidden="true" />
                      <time dateTime={session.startsAtIso}>{formatLiveClassDate(session.startsAtIso)}</time>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="size-4" aria-hidden="true" />{session.durationMin} min
                    </span>
                    <span>With {session.hostName}</span>
                  </div>
                  {!session.cancelled && !session.ended && (
                    <div className="mt-auto space-y-2 pt-2">
                      {session.registered ? (
                        session.hasMeeting ? (
                          <>
                            <Button asChild>
                              <Link prefetch={false} href={`${LIVE_CLASSES_PATH}/${encodeURIComponent(session.slug)}/join`}>
                                {session.joinOpen ? "Join class" : "Joining details"}
                              </Link>
                            </Button>
                            {!session.joinOpen && <p className="text-xs text-ink-muted">Joining opens at {formatLiveClassDate(session.opensAtIso)}.</p>}
                          </>
                        ) : <p className="text-sm text-ink-muted">Waiting for the instructor’s meeting link.</p>
                      ) : session.started ? <p className="text-sm font-medium">Registration has closed.</p>
                        : !session.hasMeeting && !session.paymentPending ? <p className="text-sm text-ink-muted">Registration opens once the meeting link is added.</p>
                        : !paymentAvailable && !session.isFree ? <p className="text-sm text-ink-muted">Razorpay checkout is temporarily unavailable.</p>
                        : (session.seatsLeft > 0 || session.paymentPending) ? (
                          <>
                            {!session.paymentPending && <p className="text-xs text-ink-muted tabular-nums">{session.seatsLeft} seats left</p>}
                            <LiveClassRegistration slug={session.slug} pricePaise={session.pricePaise} pending={session.paymentPending} />
                          </>
                        ) : <Badge variant="warning">Class full</Badge>}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}
