import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";
import { PageHeroHeader } from "@/components/layout/page-hero-header";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "Terms of use and educational scope for Usool School.",
};

export default function TermsPage() {
  return (
    <div>
      <PageHeroHeader
        tone="linen"
        badge="Terms"
        title="Terms of"
        highlight="Use."
        maxWidthClass="max-w-3xl"
      />
      <article className="mx-auto max-w-3xl space-y-6 px-4 py-10 text-sm leading-relaxed text-[var(--ink-secondary)] sm:px-6 lg:px-8">
        <p>
          <strong>Educational Scope:</strong> {BRAND.disclaimer} Content,
          examples, and calculators are strictly for learning and general awareness.
        </p>
        <p>
          Course access is licensed for individual learners. Redistribution,
          reselling, or automated scraping of video streams, PDFs, or quiz banks
          is prohibited.
        </p>
      </article>
    </div>
  );
}
