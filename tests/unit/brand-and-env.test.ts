import { describe, it, expect, beforeEach } from "vitest";
import { BRAND } from "@/lib/brand";
import { getServerEnv, resetServerEnvCache } from "@/lib/env";
import { cn } from "@/lib/utils";

describe("Brand & Env configuration", () => {
  beforeEach(() => {
    resetServerEnvCache();
  });

  it("defines F2 Fintech primary brand colour and required disclaimer", () => {
    expect(BRAND.primaryHex).toBe("#1d2ebd");
    expect(BRAND.tagline).toBe("Learn from the Doers.");
    expect(BRAND.subTagline).toBe("Real People. Real Skills. Real Learning.");
    expect(BRAND.parentName).toBe("F2 Fintech");
    expect(BRAND.disclaimer).toBe(
      "Usool School provides educational content only, not professional advice."
    );
  });

  it("parses default server environment values safely", () => {
    const env = getServerEnv();
    expect(env.NEXT_PUBLIC_APP_NAME).toBe("Usool School");
    expect(env.VOD_PROVIDER).toBe("mux");
    expect(env.LIVE_PROVIDER).toBe("livekit");
    expect(env.STORAGE_PROVIDER).toBe("r2");
    expect(env.JOBS_PROVIDER).toBe("bullmq");
    expect(env.SMTP_PORT).toBe(587);
  });

  it("merges Tailwind classes cleanly with cn()", () => {
    expect(cn("px-2 py-1", "px-4")).toBe("py-1 px-4");
  });
});
