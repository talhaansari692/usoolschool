import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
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
  title: "Pricing & Plans",
  description:
    "Simple rupee pricing with free foundational courses across every category and pay-per-course access.",
};

const TIERS = [
  {
    name: "Free Foundations",
    price: "₹0",
    description:
      "Start with free introductory courses across Career Skills, Study Systems, Budgeting, and Insurance.",
    features: [
      "Full access to free courses",
      "Free live Q&A sessions",
      "Downloadable checklists & study sheets",
      "Completion certificate with QR verification",
    ],
    cta: "Start free",
    href: "/login",
    highlighted: false,
  },
  {
    name: "Specialized Courses",
    price: "₹499 – ₹999",
    description:
      "One-time purchase per specialized course across AI Productivity, Business, Academics, or Personal Finance.",
    features: [
      "Lifetime self-paced lesson access",
      "Downloadable worksheets & templates",
      "Module quizzes & live Q&A support",
      "Verified completion certificate",
    ],
    cta: "Browse paid courses",
    href: "/courses",
    highlighted: true,
  },
] as const;

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 text-center">
        <Badge>Transparent Pricing</Badge>
        <h1 className="mt-3 font-[family-name:var(--font-heading)] text-3xl font-bold tracking-tight text-[var(--ink-primary)]">
          Pay only for the courses you need
        </h1>
        <p className="mt-2 text-sm text-[var(--ink-muted)] sm:text-base">
          No hidden auto-renewals. Essential foundation courses stay free for
          everyone.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {TIERS.map((tier) => (
          <Card
            key={tier.name}
            className={
              tier.highlighted
                ? "border-[var(--primary)] shadow-md"
                : undefined
            }
          >
            <CardHeader>
              <CardTitle>{tier.name}</CardTitle>
              <p className="mt-2 font-[family-name:var(--font-heading)] text-3xl font-bold text-[var(--ink-primary)]">
                {tier.price}
              </p>
              <CardDescription className="mt-1">
                {tier.description}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2.5 text-sm text-[var(--ink-secondary)]">
                {tier.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--success)]"
                      aria-hidden="true"
                    />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter>
              <Button
                className="w-full"
                variant={tier.highlighted ? "default" : "outline"}
                asChild
              >
                <Link href={tier.href}>{tier.cta}</Link>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
