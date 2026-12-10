import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { getCertificateById } from "@/lib/catalog/repository";
import { renderCertificatePdf } from "@/lib/certificates/pdf";
import { jsonError } from "@/lib/security/http";

export const runtime = "nodejs";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const [user, { id }] = await Promise.all([getCurrentUser(), params]);
  if (!user) return jsonError("Sign in to download your certificate.", 401);
  const certificate = await getCertificateById(id.trim().toUpperCase(), user.id);
  if (!certificate) return jsonError("Certificate not found.", 404);

  try {
    const file = await renderCertificatePdf(certificate);
    const filenameId = certificate.certificateId.replace(/[^a-z0-9-]/gi, "");
    return new NextResponse(Uint8Array.from(file), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="Usool-School-${filenameId}.pdf"`,
        "Content-Length": String(file.length),
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return jsonError("The certificate PDF could not be generated. Try again shortly.", 503);
  }
}
