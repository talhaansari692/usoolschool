import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { buffer } from "node:stream/consumers";
import PDFDocument from "pdfkit";
import QRCode from "qrcode";
import { BRAND } from "@/lib/brand";
import {
  CERTIFICATE_FOREST,
  CERTIFICATE_GOLD,
  CERTIFICATE_PAPER,
  certificateVerifyUrl,
  formatCertificateDate,
  type CertificateDetails,
} from "./presentation";

const page = { width: 842, height: 595 };
const muted = "#45564c";

function drawFittedText(
  doc: PDFKit.PDFDocument,
  value: string,
  options: { x: number; y: number; width: number; size: number; lines: number }
) {
  const { x, y, width, lines } = options;
  doc.font("Title");

  let rendered: string[] = [];
  let size = options.size;
  for (; size >= 9; size -= 1) {
    doc.fontSize(size);
    rendered = [];
    let line = "";
    for (const word of value.trim().split(/\s+/)) {
      const next = line ? `${line} ${word}` : word;
      if (line && doc.widthOfString(next) > width) {
        rendered.push(line);
        line = word;
      } else {
        line = next;
      }
    }
    rendered.push(line);
    if (rendered.length <= lines && rendered.every((text) => doc.widthOfString(text) <= width)) break;
  }

  for (const [index, line] of rendered.slice(0, lines).entries()) {
    doc.text(line, x, y + index * size * 1.24, { lineBreak: false });
  }
}

export async function renderCertificatePdf(certificate: CertificateDetails) {
  const verifyUrl = certificateVerifyUrl(certificate.certificateId);
  const [font, qr] = await Promise.all([
    readFile(join(process.cwd(), "src/app/fonts/poppins-semibold-certificate.ttf")),
    QRCode.toBuffer(verifyUrl, { width: 300, margin: 4, errorCorrectionLevel: "M", color: { dark: CERTIFICATE_FOREST, light: "#ffffff" } }),
  ]);
  const doc = new PDFDocument({
    size: [page.width, page.height],
    margin: 0,
    info: { Title: "Certificate of Completion", Author: BRAND.name, Subject: certificate.courseTitle },
  });
  const output = buffer(doc);
  doc.registerFont("Title", font);

  doc.rect(0, 0, page.width, page.height).fill(CERTIFICATE_PAPER);
  doc.rect(0, 0, 19, page.height).fill(CERTIFICATE_FOREST);
  doc.rect(31, 22, 789, 551).lineWidth(1).stroke(CERTIFICATE_GOLD);
  doc.rect(37, 28, 777, 539).lineWidth(0.5).stroke("#d4c29a");

  doc.fillColor(CERTIFICATE_FOREST).font("Title").fontSize(17).text(BRAND.name, 66, 61, { lineBreak: false });
  doc.fillColor(muted).font("Helvetica").fontSize(10).text(`${BRAND.poweredByLabel} ${BRAND.parentName}`, 66, 86, { lineBreak: false });
  doc.moveTo(66, 115).lineTo(556, 115).lineWidth(0.65).stroke(CERTIFICATE_GOLD);

  doc.fillColor(CERTIFICATE_FOREST).font("Times-Bold").fontSize(41).text("Certificate of Completion", 66, 143, { lineBreak: false });
  doc.fillColor(muted).font("Helvetica").fontSize(13).text("This certifies that", 67, 211, { lineBreak: false });
  doc.fillColor(CERTIFICATE_FOREST);
  drawFittedText(doc, certificate.userName, { x: 66, y: 239, width: 486, size: 38, lines: 2 });
  doc.fillColor(muted).font("Helvetica").fontSize(13).text("successfully completed", 67, 341, { lineBreak: false });
  doc.fillColor(CERTIFICATE_FOREST);
  drawFittedText(doc, certificate.courseTitle, { x: 66, y: 370, width: 486, size: 25, lines: 2 });
  doc.fillColor(muted);
  drawFittedText(doc, certificate.categoryName, { x: 67, y: 458, width: 490, size: 13, lines: 1 });

  doc.moveTo(66, 496).lineTo(556, 496).lineWidth(0.65).stroke(CERTIFICATE_GOLD);
  doc.fillColor(muted).font("Helvetica").fontSize(10).text("DATE ISSUED", 68, 515, { lineBreak: false });
  doc.fillColor(CERTIFICATE_FOREST).font("Title").fontSize(12).text(formatCertificateDate(certificate.issuedAt), 68, 531, { lineBreak: false });
  doc.fillColor(muted).font("Helvetica").fontSize(10).text("CERTIFICATE ID", 326, 515, { lineBreak: false });
  doc.fillColor(CERTIFICATE_FOREST).font("Title").fontSize(12).text(certificate.certificateId, 326, 531, { lineBreak: false });

  doc.roundedRect(591, 62, 191, 472, 8).fill(CERTIFICATE_FOREST);
  doc.circle(686.5, 167, 61).lineWidth(1).stroke(CERTIFICATE_GOLD);
  doc.circle(686.5, 167, 52).lineWidth(0.65).stroke("#e3c98d");
  doc.fillColor("#e3c98d").font("Times-Bold").fontSize(39).text("U", 632, 145, { width: 109, align: "center" });
  doc.fillColor(CERTIFICATE_PAPER).font("Title").fontSize(13).text("VERIFIED", 604, 243, { width: 165, align: "center" });
  doc.image(qr, 617, 295, { width: 139, link: verifyUrl });
  doc.fillColor(CERTIFICATE_PAPER).font("Helvetica").fontSize(11).text("Scan to verify", 604, 451, { width: 165, align: "center", link: verifyUrl });
  doc.fillColor("#e3c98d").font("Helvetica").fontSize(10).text("Open verification page", 604, 477, { width: 165, align: "center", link: verifyUrl, underline: true });

  doc.end();
  return output;
}
