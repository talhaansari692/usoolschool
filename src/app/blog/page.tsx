import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHeroHeader } from "@/components/layout/page-hero-header";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Articles",
  description:
    "Plain-language guides on workplace communication, smart study systems, business operations, and personal finance.",
};

const STARTER_GUIDES = [
  {
    title: "Writing crisp workplace emails people read in 30 seconds",
    summary:
      "Use the Context-Action-Deadline structure to simplify everyday updates and team communication.",
    courseHref: "/courses/workplace-communication-and-excel",
    tag: "Career & Tech Skills",
  },
  {
    title: "Why passive re-reading fails and active recall works",
    summary:
      "Build simple 1-3-7 day revision loops for exams, certifications, and tough technical subjects.",
    courseHref: "/courses/concept-clarity-study-systems",
    tag: "Academics & Study",
  },
  {
    title: "How to read your CIBIL report & loan terms clearly",
    summary:
      "Understand DPD codes, credit utilization under 30%, and reducing-balance EMI math.",
    courseHref: "/courses/understanding-credit-score-and-loans",
    tag: "Personal Finance",
  },
] as const;

export default function BlogPage() {
  return (
    <div>
      <PageHeroHeader
        tone="gold"
        badge="Reading Room"
        title="Practical guides &"
        highlight="explainers."
        description="Short reading notes linked directly to our structured hands-on courses."
        maxWidthClass="max-w-6xl"
      />

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          {STARTER_GUIDES.map((guide) => (
            <Card key={guide.title} className="glass-bento flex flex-col justify-between overflow-hidden">
              <div
                aria-hidden="true"
                className="h-1.5 w-full bg-gradient-to-r from-emerald-700 via-emerald-500 to-orange-500"
              />
              <CardHeader>
                <Badge className="w-fit">{guide.tag}</Badge>
                <CardTitle className="mt-3">{guide.title}</CardTitle>
                <CardDescription className="leading-relaxed">
                  {guide.summary}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link
                  href={guide.courseHref}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--primary)] hover:underline"
                >
                  Open related course
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
