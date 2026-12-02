import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";
import { PoweredByF2 } from "@/components/brand/powered-by-f2";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "About Usool School",
  description:
    "Why F2 Fintech built Usool School to bring plain-language, practical education across skills, business, academics, and finance to learners across India.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
      <div className="space-y-3">
        <Badge>About Us</Badge>
        <h1 className="font-[family-name:var(--font-heading)] text-3xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-4xl">
          &ldquo;Usool&rdquo; means principles.
        </h1>
        <p className="text-base leading-relaxed text-[var(--ink-secondary)]">
          Usool School is a multi-category learning platform for Indian learners
          — covering career &amp; tech skills, business &amp; MSME growth,
          academics, and everyday personal finance — built and powered by F2
          Fintech.
        </p>
        <PoweredByF2 />
      </div>

      <Card>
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
  );
}
