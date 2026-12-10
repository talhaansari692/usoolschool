import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Award, Download } from "lucide-react";
import { DashboardHeading } from "@/components/dashboard/learning-panels";
import { Button } from "@/components/ui/button";
import { getUserCertificates } from "@/lib/catalog/repository";
import { getDashboardUser } from "@/lib/dashboard/learning";
import { certificateDownloadHref, certificateVerifyHref, formatCertificateDate } from "@/lib/certificates/presentation";

export const metadata: Metadata = { title: "Certificates" };

export default async function CertificatesPage() {
  const user = await getDashboardUser();
  const certificates = await getUserCertificates(user.id);

  return (
    <div className="space-y-7">
      <DashboardHeading tone="gold" title="Certificates" description="View and share your course completion certificates." />
      {certificates.length === 0 ? (
        <section className="flex flex-col items-start gap-3 rounded-2xl border border-border-subtle bg-surface p-6 sm:p-8">
          <Award className="size-6 text-accent-ink" aria-hidden="true" />
          <h2 className="font-heading text-lg font-semibold">No certificates earned yet</h2>
          <p className="text-pretty text-sm text-ink-muted">Finish every lesson in a course to earn a certificate.</p>
          <Button className="mt-1" asChild><Link href="/dashboard/courses">Go to My Courses <ArrowRight className="size-4" aria-hidden="true" /></Link></Button>
        </section>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {certificates.map((certificate) => (
            <li key={certificate.certificateId} className="certificate-card flex min-w-0 flex-col gap-4 overflow-hidden rounded-2xl border border-border-subtle bg-surface p-4">
              <div className="certificate-paper relative grid min-h-39 content-between gap-3 overflow-hidden rounded-xl border border-[#d4c29a] px-4 py-3.5">
                <p className="flex items-center gap-2 text-xs font-semibold">
                  <Award className="size-5 text-[#8b6328]" aria-hidden="true" /> Certificate of Completion
                </p>
                <h2 className="certificate-serif text-balance break-words text-xl font-bold leading-tight">{certificate.courseTitle}</h2>
                <p className="certificate-muted text-xs">Issued <time dateTime={certificate.issuedAt}>{formatCertificateDate(certificate.issuedAt)}</time></p>
              </div>
              <div className="mt-auto flex flex-wrap items-center gap-2">
                <Button size="sm" asChild>
                  <a href={certificateDownloadHref(certificate.certificateId)} download><Download className="size-4" aria-hidden="true" /> Download PDF</a>
                </Button>
                <Button size="sm" variant="outline" asChild>
                  <Link href={certificateVerifyHref(certificate.certificateId)}>View certificate</Link>
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
