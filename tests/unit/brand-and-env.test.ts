import { describe, it, expect, beforeEach } from "vitest";
import { BRAND } from "@/lib/brand";
import { getServerEnv, resetServerEnvCache } from "@/lib/env";
import { normalizeDatabaseUrl } from "@/lib/db/mongoose";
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

  it("uses Atlas DNS when the connection URL carries the local replica set name", () => {
    const atlas = "mongodb+srv://user:p%40ss@school.example.mongodb.net/usoolschool";
    expect(normalizeDatabaseUrl(atlas + "?replicaSet=rs0&retryWrites=true"))
      .toBe(atlas + "?retryWrites=true");
    expect(normalizeDatabaseUrl(atlas + "?replicaSet=atlas-shard-0"))
      .toBe(atlas + "?replicaSet=atlas-shard-0");
    const local = "mongodb://localhost:27017/usoolschool?replicaSet=rs0";
    expect(normalizeDatabaseUrl(local)).toBe(local);
  });
});
