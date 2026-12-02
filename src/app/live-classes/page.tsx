import type { Metadata } from "next";
import Link from "next/link";
import { Calendar, Clock, Users, Video } from "lucide-react";
import { formatRupeesFromPaise } from "@/lib/catalog/courses";
import { getUpcomingLiveClasses } from "@/lib/catalog/repository";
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
  const sessions = await getUpcomingLiveClasses();

  const eventSchemas = sessions.map((session) => ({
    "@context": "https://schema.org",
    "@type": "EducationEvent",
    name: session.titleEn,
    description: session.description,
    startDate: session.startsAtIso,
    eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode",
  }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(eventSchemas) }}
      />

      <div className="mb-8 max-w-2xl space-y-2">
        <Badge>Live Calendar</Badge>
        <h1 className="font-[family-name:var(--font-heading)] text-3xl font-bold tracking-tight text-[var(--ink-primary)]">
          Upcoming live Q&amp;A clinics
        </h1>
        <p className="text-sm text-[var(--ink-muted)] sm:text-base">
          Interactive sessions with practitioners. Ask real questions and watch
          recordings in your library afterwards.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {sessions.map((session) => (
          <Card key={session.slug} className="flex flex-col justify-between">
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
                  {new Date(session.startsAtIso).toLocaleString("en-IN", {
                    weekday: "short",
                    day: "numeric",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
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
              <Button className="w-full" asChild>
                <Link href="/login">Sign in to reserve seat</Link>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
