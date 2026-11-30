import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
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
    "Plain-language guides on budgeting, CIBIL reports, tax regimes, and MSME cash flow.",
};

const STARTER_GUIDES = [
  {
    title: "How to read your CIBIL report in 10 minutes",
    summary:
      "What DPD codes, credit utilization under 30%, and hard enquiries mean in plain English.",
    courseHref: "/courses/understanding-credit-score-and-loans",
    tag: "Credit & Loans",
  },
  {
    title: "Old vs. New Tax Regime: checking your break-even point",
    summary:
      "When HRA and 80C deductions actually outweigh the lower New Regime slab rates.",
    courseHref: "/courses/tax-planning-for-salaried-people",
    tag: "Taxes & ITR",
  },
  {
    title: "Why profitable kirana & MSME shops still run short on cash",
    summary:
      "Separating owner drawings, credit sales, and GST input-credit timing.",
    courseHref: "/courses/business-finance-for-msmes",
    tag: "MSME Finance",
  },
] as const;

export default function BlogPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 max-w-2xl space-y-2">
        <Badge>Reading Room</Badge>
        <h1 className="font-[family-name:var(--font-heading)] text-3xl font-bold tracking-tight text-[var(--ink-primary)]">
          Practical guides &amp; explainers
        </h1>
        <p className="text-sm text-[var(--ink-muted)] sm:text-base">
          Short reading notes linked directly to our structured courses.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {STARTER_GUIDES.map((guide) => (
          <Card key={guide.title} className="flex flex-col justify-between">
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
  );
}
