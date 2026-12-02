import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Award, CheckCircle2, ShieldAlert } from "lucide-react";
import { getCertificateById } from "@/lib/catalog/repository";
import { PoweredByF2 } from "@/components/brand/powered-by-f2";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Certificate Details",
};

export default async function VerifyCertificateDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const certificate = await getCertificateById(decodeURIComponent(id));

  return (
    <div className="mx-auto max-w-xl space-y-6 px-4 py-16 sm:px-6 lg:px-8">
      <Link
        href="/verify"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--ink-muted)] hover:text-[var(--primary)]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to certificate lookup
      </Link>

      {certificate ? (
        <Card className="border-[var(--success-border)]">
          <CardHeader className="space-y-3">
            <Badge variant="success" className="w-fit">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Authentic Certificate · {certificate.certificateId}
            </Badge>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <Award className="h-6 w-6 text-[var(--primary)]" aria-hidden="true" />
              {certificate.courseTitle}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-[var(--ink-secondary)]">
            <div className="grid gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
              <div>
                <p className="text-xs text-[var(--ink-muted)]">Awarded to</p>
                <p className="font-semibold text-[var(--ink-primary)]">
                  {certificate.userName}
                </p>
              </div>
              <div>
                <p className="text-xs text-[var(--ink-muted)]">Category</p>
                <p className="font-medium text-[var(--ink-primary)]">
                  {certificate.categoryName}
                </p>
              </div>
              <div>
                <p className="text-xs text-[var(--ink-muted)]">Issued on</p>
                <p className="font-medium text-[var(--ink-primary)]">
                  {new Date(certificate.issuedAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <PoweredByF2 size="sm" />
              <Button size="sm" variant="outline" asChild>
                <Link href={`/courses/${certificate.courseSlug}`}>
                  View course
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-[var(--error-border)]">
          <CardHeader>
            <Badge variant="error" className="w-fit">
              <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
              Not Found
            </Badge>
            <CardTitle className="mt-2 text-xl">
              No verified certificate found for &ldquo;{id}&rdquo;
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-[var(--ink-muted)]">
            <p>
              Double-check the Certificate ID or confirm the course was completed while connected to MongoDB.
            </p>
            <Button size="sm" variant="outline" asChild>
              <Link href="/verify">Try another ID</Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
