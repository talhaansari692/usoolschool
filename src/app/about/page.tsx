import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";
import { PoweredByF2 } from "@/components/brand/powered-by-f2";
import { PageHeroHeader } from "@/components/layout/page-hero-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "About Usool School",
  description:
    "Why F2 Fintech built Usool School to bring plain-language, practical education across skills, business, academics, and finance to learners across India.",
};

export default function AboutPage() {
  return (
    <div>
      <PageHeroHeader
        badge="About Us"
        title="“Usool” means"
        highlight="principles."
        description="Usool School is a multi-category learning platform for Indian learners — covering career & tech skills, business & MSME growth, academics, and everyday personal finance — built and powered by F2 Fintech."
        actions={<PoweredByF2 />}
        maxWidthClass="max-w-4xl"
      />

      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <Card className="glass-bento">
          <CardHeader>
            <CardTitle>Our educational promise</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
            <p>
              Real progress comes when strong foundations meet clear explanations
              — whether you are mastering workplace communication and Excel,
              improving academic study habits, running a local business, or
              reading a loan Key Fact Statement cleanly.
            </p>
            <p>
              {BRAND.disclaimer} We focus strictly on clarity, structured
              lessons, and verifiable learning outcomes.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
