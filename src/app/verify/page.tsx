import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { PoweredByF2 } from "@/components/brand/powered-by-f2";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Verify Certificate",
  description:
    "Verify an Usool School completion certificate issued with Powered by F2 Fintech branding.",
};

export default function VerifyIndexPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16 sm:px-6 lg:px-8">
      <Card>
        <CardHeader className="space-y-2">
          <Badge className="w-fit">Certificate Verification</Badge>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <ShieldCheck className="h-6 w-6 text-[var(--primary)]" aria-hidden="true" />
            Verify an Usool School certificate
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-[var(--ink-secondary)]">
          <p>
            Every certificate generated upon completing a course carries a
            unique QR link pointing to{" "}
            <code className="rounded bg-[var(--bg-surface-muted)] px-1.5 py-0.5 text-xs">
              /verify/[certificate-id]
            </code>
            .
          </p>
          <PoweredByF2 size="sm" />
        </CardContent>
      </Card>
    </div>
  );
}
