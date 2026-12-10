import type { Metadata } from "next";
import Link from "next/link";
import { Calendar, Clock, Users, Video } from "lucide-react";
import { formatRupeesFromPaise } from "@/lib/catalog/courses";
import { getCurrentUser } from "@/lib/auth/session";
import { formatLiveClassDate, LIVE_CLASSES_PATH, liveClassHref, liveClassLoginHref } from "@/lib/live-classes/schedule";
import { getUpcomingLiveClasses } from "@/lib/catalog/repository";
import { PageHeroHeader } from "@/components/layout/page-hero-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Live Classes Calendar",
  description:
    "Join upcoming live Q&A workshops across career skills, AI productivity, academics, business, and finance.",
};

export default async function LiveClassesPage() {
  const [sessions, user] = await Promise.all([getUpcomingLiveClasses(), getCurrentUser()]);

  const eventSchemas = sessions.map((session) => ({
    "@context": "https://schema.org",
    "@type": "EducationEvent",
    name: session.titleEn,
    description: session.description,
    startDate: session.startsAtIso,
    eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode",
  }));

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(eventSchemas) }}
      />

      <PageHeroHeader
        tone="gold"
        badge="Live Calendar"
        title="Upcoming live classes"
        description="Ask questions and learn directly from instructors in scheduled online sessions."
        actions={user && <Button asChild><Link href={LIVE_CLASSES_PATH}>My Live Classes</Link></Button>}
      />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {sessions.length === 0 && (
          <p className="rounded-2xl border border-border-subtle bg-surface p-5 text-ink-muted">No upcoming live classes are scheduled.</p>
        )}
        <div className="grid gap-6 md:grid-cols-3">
          {sessions.map((session) => (
            <Card key={session.slug} className="glass-bento flex flex-col justify-between overflow-hidden">
              <div
                aria-hidden="true"
                className="h-1.5 w-full bg-gradient-to-r from-emerald-700 via-emerald-500 to-orange-500"
              />
            <CardHeader className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <Badge>{session.topicTag}</Badge>
                <Badge variant={session.isFree ? "success" : "outline"}>
                  {formatRupeesFromPaise(session.pricePaise)}
                </Badge>
              </div>
              <CardTitle>{session.titleEn}</CardTitle>
              <CardDescription className="leading-relaxed">
                {session.description}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-xs text-[var(--ink-secondary)]">
              <p className="flex items-center gap-2">
                <Calendar className="h-3.5 w-3.5 text-[var(--primary)]" aria-hidden="true" />
                <span>
                  {formatLiveClassDate(session.startsAtIso)}
                </span>
              </p>
              <p className="flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 text-[var(--primary)]" aria-hidden="true" />
                <span>{session.durationMin} minutes</span>
              </p>
              <p className="flex items-center gap-2">
                <Video className="h-3.5 w-3.5 text-[var(--primary)]" aria-hidden="true" />
                <span>
                  {session.hostName} · {session.hostRole}
                </span>
              </p>
              <p className="flex items-center gap-2">
                <Users className="h-3.5 w-3.5 text-[var(--primary)]" aria-hidden="true" />
                <span>Capacity: {session.capacity} seats</span>
              </p>
            </CardContent>
            <CardFooter className="border-t border-[var(--border-subtle)] pt-4">
              <Button className="w-full rounded-full" asChild>
                <Link href={user ? liveClassHref(session.slug) : liveClassLoginHref(session.slug)}>
                  {user ? "Open in dashboard" : "Sign in to register"}
                </Link>
              </Button>
            </CardFooter>
          </Card>
        ))}
        </div>
      </div>
    </div>
  );
}
