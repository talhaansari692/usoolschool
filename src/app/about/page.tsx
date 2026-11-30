import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";
import { PoweredByF2 } from "@/components/brand/powered-by-f2";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "About Usool School",
  description:
    "Why F2 Fintech built Usool School to bring plain-language financial principles to Indian learners.",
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
          Usool School is a financial education platform for Indian learners —
          students, salaried earners, and small business owners — created and
          powered by F2 Fintech.
        </p>
        <PoweredByF2 />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Our educational promise</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
          <p>
            Most financial mistakes happen not because people are careless, but
            because important terms — reducing-balance interest, Key Fact
            Statements, health policy sub-limits, or Form 16 reconciliation —
            are rarely explained simply.
          </p>
          <p>
            {BRAND.disclaimer} We never promise returns or push products inside
            lessons.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
