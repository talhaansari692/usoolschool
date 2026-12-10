import Image from "next/image";
import QRCode from "qrcode";
import { BRAND } from "@/lib/brand";
import {
  CERTIFICATE_FOREST,
  certificateVerifyUrl,
  formatCertificateDate,
  type CertificateDetails,
} from "@/lib/certificates/presentation";

export async function CertificatePaper({ certificate }: { certificate: CertificateDetails }) {
  const qr = await QRCode.toDataURL(certificateVerifyUrl(certificate.certificateId), {
    width: 288,
    margin: 4,
    errorCorrectionLevel: "M",
    color: { dark: CERTIFICATE_FOREST, light: "#ffffff" },
  });

  return (
    <article aria-labelledby="certificate-title" className="certificate-paper relative isolate overflow-hidden rounded-2xl p-4 sm:p-7">
      <div className="certificate-frame grid items-stretch gap-5 p-4 sm:gap-7 sm:p-7 md:grid-cols-[minmax(0,1fr)_11rem] lg:grid-cols-[minmax(0,1fr)_13rem] lg:p-9">
        <div className="min-w-0 space-y-5 sm:space-y-7">
          <div className="certificate-rule border-b pb-4">
            <p className="font-heading text-lg font-bold">{BRAND.name}</p>
            <p className="certificate-muted text-xs">{BRAND.poweredByLabel} {BRAND.parentName}</p>
          </div>
          <h1 id="certificate-title" className="certificate-serif text-balance text-3xl font-bold leading-none sm:text-5xl">
            Certificate of Completion
          </h1>
          <div>
            <p className="certificate-muted mb-1 text-sm">This certifies that</p>
            <p className="break-words font-heading text-3xl font-bold leading-tight sm:text-4xl">{certificate.userName}</p>
          </div>
          <div>
            <p className="certificate-muted mb-1 text-sm">successfully completed</p>
            <h2 className="text-balance break-words font-heading text-xl font-semibold sm:text-2xl">{certificate.courseTitle}</h2>
            <p className="certificate-muted mt-1 break-words text-sm">{certificate.categoryName}</p>
          </div>
          <dl className="certificate-rule grid gap-3 border-t pt-4 sm:grid-cols-2">
            <div>
              <dt className="certificate-muted text-xs">Date issued</dt>
              <dd className="mt-0.5 font-semibold"><time dateTime={certificate.issuedAt}>{formatCertificateDate(certificate.issuedAt)}</time></dd>
            </div>
            <div>
              <dt className="certificate-muted text-xs">Certificate ID</dt>
              <dd className="mt-0.5 break-words font-semibold tabular-nums">{certificate.certificateId}</dd>
            </div>
          </dl>
        </div>

        <div className="certificate-verification flex flex-wrap items-center justify-center gap-4 rounded-xl p-4 text-center md:flex-col md:gap-6 md:py-7">
          <div className="flex flex-col items-center gap-2.5">
            <div aria-hidden="true" className="certificate-seal grid size-17 place-items-center rounded-full border sm:size-24">
              <span className="certificate-serif text-4xl font-bold">U</span>
            </div>
            <p className="text-sm font-semibold">Verified certificate</p>
          </div>
          <div className="space-y-1.5">
            <Image src={qr} width={136} height={136} alt="QR code for online certificate verification" unoptimized className="mx-auto size-24 rounded-md sm:size-32" />
            <p className="text-xs text-emerald-100">Scan to verify</p>
          </div>
        </div>
      </div>
    </article>
  );
}
