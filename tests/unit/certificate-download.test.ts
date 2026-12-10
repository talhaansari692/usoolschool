import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/certificates/[id]/download/route";

const { getCurrentUser, getCertificateById, renderCertificatePdf } = vi.hoisted(() => ({
  getCurrentUser: vi.fn(),
  getCertificateById: vi.fn(),
  renderCertificatePdf: vi.fn(),
}));
vi.mock("@/lib/auth/session", () => ({ getCurrentUser }));
vi.mock("@/lib/catalog/repository", () => ({ getCertificateById }));
vi.mock("@/lib/certificates/pdf", () => ({ renderCertificatePdf }));

const endpoint = new Request("http://localhost:3000/api/certificates/US-ABC12345/download");
const params = Promise.resolve({ id: "us-abc12345" });

beforeEach(() => vi.resetAllMocks());

describe("Certificate PDF download", () => {
  it("checks the signed-in holder before generating a PDF", async () => {
    getCurrentUser.mockResolvedValue(null);
    expect((await GET(endpoint, { params })).status).toBe(401);
    expect(getCertificateById).not.toHaveBeenCalled();

    getCurrentUser.mockResolvedValue({ id: "other-user" });
    getCertificateById.mockResolvedValue(null);
    expect((await GET(endpoint, { params })).status).toBe(404);
    expect(getCertificateById).toHaveBeenCalledWith("US-ABC12345", "other-user");
    expect(renderCertificatePdf).not.toHaveBeenCalled();
  });

  it("serves the holder’s certificate as a private PDF attachment", async () => {
    getCurrentUser.mockResolvedValue({ id: "holder" });
    getCertificateById.mockResolvedValue({ certificateId: "US-ABC12345" });
    renderCertificatePdf.mockResolvedValue(Buffer.from("%PDF-1.3"));
    const result = await GET(endpoint, { params });
    expect(result.status).toBe(200);
    expect(result.headers.get("Content-Type")).toBe("application/pdf");
    expect(result.headers.get("Content-Disposition")).toBe('attachment; filename="Usool-School-US-ABC12345.pdf"');
    expect(result.headers.get("Cache-Control")).toBe("private, no-store");
    expect(await result.text()).toBe("%PDF-1.3");
  });
});
