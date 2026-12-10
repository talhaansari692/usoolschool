import type { Metadata } from "next";
import { PageHeroHeader } from "@/components/layout/page-hero-header";
import { PoweredByF2 } from "@/components/brand/powered-by-f2";
import { VerifyCertificateLookup } from "@/components/public/verify-certificate-client";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Verify Certificate",
  description:
    "Verify an Usool School completion certificate issued with Powered by F2 Fintech branding.",
};

export default function VerifyIndexPage() {
  return (
    <div>
      <PageHeroHeader
        tone="gold"
        title="Verify a certificate"
        description="Enter the certificate ID or scan the QR code on the learner’s completion certificate."
        maxWidthClass="max-w-5xl"
      />
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <Card className="certificate-card max-w-xl">
          <CardContent className="space-y-5 p-5 sm:p-6">
            <VerifyCertificateLookup />
            <PoweredByF2 size="sm" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
