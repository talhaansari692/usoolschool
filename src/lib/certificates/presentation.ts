import type { CertificateRecord } from "@/lib/catalog/repository";
import { getServerEnv } from "@/lib/env";

export type CertificateDetails = Omit<CertificateRecord, "userEmail">;

export const CERTIFICATE_PAPER = "#faf6e9";
export const CERTIFICATE_FOREST = "#112f27";
export const CERTIFICATE_GOLD = "#b4873d";

const issuedDate = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

export function formatCertificateDate(date: string) {
  return issuedDate.format(new Date(date));
}

export function certificateVerifyHref(id: string) {
  return `/verify/${encodeURIComponent(id)}`;
}

export function certificateDownloadHref(id: string) {
  return `/api/certificates/${encodeURIComponent(id)}/download`;
}

export function certificateVerifyUrl(id: string) {
  return new URL(certificateVerifyHref(id), getServerEnv().NEXT_PUBLIC_APP_URL).href;
}
