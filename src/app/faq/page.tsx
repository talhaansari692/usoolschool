import type { Metadata } from "next";
import { SEED_FAQS } from "@/lib/catalog/courses";
import { PageHeroHeader } from "@/components/layout/page-hero-header";
import { FaqAccordion } from "@/components/public/faq-accordion";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Answers to common questions about Usool School courses, Email OTP login, pricing, and certificates.",
};

export default function FaqPage() {
  return (
    <div>
      <PageHeroHeader
        tone="linen"
        badge="Help Centre"
        title="Frequently asked"
        highlight="questions."
        description="Clear answers on courses, Email OTP sign-in, instructor onboarding, pricing, and verified certificates."
        maxWidthClass="max-w-4xl"
      />
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <FaqAccordion items={SEED_FAQS} />
      </div>
    </div>
  );
}
