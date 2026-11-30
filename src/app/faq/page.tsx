import type { Metadata } from "next";
import { SEED_FAQS } from "@/lib/catalog/courses";
import { FaqAccordion } from "@/components/public/faq-accordion";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Answers to common questions about Usool School courses, Email OTP login, pricing, and certificates.",
};

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
      <div className="space-y-2">
        <Badge>Help Centre</Badge>
        <h1 className="font-[family-name:var(--font-heading)] text-3xl font-bold tracking-tight text-[var(--ink-primary)]">
          Frequently asked questions
        </h1>
      </div>
      <FaqAccordion items={SEED_FAQS} />
    </div>
  );
}
