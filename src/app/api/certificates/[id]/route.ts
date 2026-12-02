import { NextResponse } from "next/server";
import { getCertificateById } from "@/lib/catalog/repository";
import { jsonError } from "@/lib/security/http";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const cert = await getCertificateById(id.trim());
  if (!cert) {
    return jsonError("Certificate not found.", 404);
  }
  return NextResponse.json({ ok: true, certificate: cert });
}
