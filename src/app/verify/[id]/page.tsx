import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Download, ShieldAlert, ShieldCheck } from "lucide-react";
import { CertificatePaper } from "@/components/certificates/certificate-paper";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth/session";
import { getCertificateById } from "@/lib/catalog/repository";
import { certificateDownloadHref } from "@/lib/certificates/presentation";

export const metadata: Metadata = { title: "Certificate Details" };

export default async function VerifyCertificateDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const normalizedId = id.trim().toUpperCase();
  const [certificate, user] = await Promise.all([getCertificateById(normalizedId), getCurrentUser()]);
  const canDownload = certificate && user && await getCertificateById(normalizedId, user.id);

  return (
    <div className="mx-auto max-w-5xl space-y-5 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/verify" className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent-ink hover:underline">
          <ArrowLeft className="size-4" aria-hidden="true" /> Back to certificate lookup
        </Link>
        {certificate && (
          <Badge variant="success">
            <ShieldCheck className="size-3.5" aria-hidden="true" /> Verified by Usool School
          </Badge>
        )}
      </div>

      {certificate ? (
        <>
          <CertificatePaper certificate={certificate} />
          <div className="flex flex-wrap justify-end gap-2.5">
            <Button variant="outline" asChild><Link href={`/courses/${encodeURIComponent(certificate.courseSlug)}`}>View course</Link></Button>
            {canDownload && (
              <Button asChild>
                <a href={certificateDownloadHref(certificate.certificateId)} download>
                  <Download className="size-4" aria-hidden="true" /> Download PDF
                </a>
              </Button>
            )}
          </div>
        </>
      ) : (
        <section className="flex flex-col items-start gap-3 rounded-2xl border border-error-border bg-surface p-6">
          <ShieldAlert className="size-7 text-error" aria-hidden="true" />
          <h1 className="text-balance break-words font-heading text-2xl font-bold">Certificate not found</h1>
          <p className="break-words text-ink-muted">Check the certificate ID &ldquo;{id}&rdquo; and try again.</p>
          <Button variant="outline" asChild><Link href="/verify">Try another ID</Link></Button>
        </section>
      )}
    </div>
  );
}
