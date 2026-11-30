import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "Terms of use and educational scope for Usool School.",
};

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-6 px-4 py-12 text-sm leading-relaxed text-[var(--ink-secondary)] sm:px-6 lg:px-8">
      <Badge>Terms</Badge>
      <h1 className="font-[family-name:var(--font-heading)] text-3xl font-bold text-[var(--ink-primary)]">
        Terms of Use
      </h1>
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
  );
}
