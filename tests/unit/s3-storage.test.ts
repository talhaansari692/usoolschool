import { afterEach, describe, expect, it } from "vitest";
import { resetServerEnvCache } from "@/lib/env";
import {
  createPresignedPutUrl,
  getStorageConfig,
  isStorageConfigured,
  sanitizeStorageKey,
} from "@/lib/storage/s3";

const ORIGINAL_ENV = { ...process.env };

afterEach(() => {
  process.env = { ...ORIGINAL_ENV };
  resetServerEnvCache();
});

describe("S3 Object Storage Configuration & SigV4 Presigner", () => {
  it("reports unconfigured when access keys are missing", () => {
    delete process.env.STORAGE_ACCESS_KEY_ID;
    delete process.env.STORAGE_SECRET_ACCESS_KEY;
    process.env.STORAGE_PROVIDER = "s3";
    resetServerEnvCache();

    expect(isStorageConfigured()).toBe(false);
    expect(() =>
      createPresignedPutUrl({
        key: "courses/demo.mp4",
        contentType: "video/mp4",
      })
    ).toThrow(/not configured/i);
  });

  it("generates a valid AWS S3 SigV4 presigned PUT URL with ap-south-1 default", () => {
    process.env.STORAGE_PROVIDER = "s3";
    process.env.STORAGE_REGION = "ap-south-1";
    process.env.STORAGE_BUCKET = "usool-school-assets";
    process.env.STORAGE_ACCESS_KEY_ID = "AKIAEXAMPLE123456";
    process.env.STORAGE_SECRET_ACCESS_KEY = "secret-example-key-for-testing";
    delete process.env.STORAGE_ENDPOINT;
    delete process.env.STORAGE_PUBLIC_BASE_URL;
    resetServerEnvCache();

    expect(isStorageConfigured()).toBe(true);
    const cfg = getStorageConfig();
    expect(cfg.endpoint).toBe("https://usool-school-assets.s3.ap-south-1.amazonaws.com");
    expect(cfg.usePathStyle).toBe(false);

    const res = createPresignedPutUrl({
      key: "courses/1700000000000-lesson-one.mp4",
      contentType: "video/mp4",
      expiresInSeconds: 600,
      now: new Date("2026-12-03T08:00:00.000Z"),
    });

    const parsed = new URL(res.uploadUrl);
    expect(parsed.origin).toBe("https://usool-school-assets.s3.ap-south-1.amazonaws.com");
    expect(parsed.pathname).toBe("/courses/1700000000000-lesson-one.mp4");
    expect(parsed.searchParams.get("X-Amz-Algorithm")).toBe("AWS4-HMAC-SHA256");
    expect(parsed.searchParams.get("X-Amz-Credential")).toBe(
      "AKIAEXAMPLE123456/20261203/ap-south-1/s3/aws4_request"
    );
    expect(parsed.searchParams.get("X-Amz-Date")).toBe("20261203T080000Z");
    expect(parsed.searchParams.get("X-Amz-Expires")).toBe("600");
    expect(parsed.searchParams.get("X-Amz-SignedHeaders")).toBe("content-type;host");
    expect(parsed.searchParams.get("X-Amz-Signature")).toMatch(/^[0-9a-f]{64}$/);
    expect(res.publicUrl).toBe(
      "https://usool-school-assets.s3.ap-south-1.amazonaws.com/courses/1700000000000-lesson-one.mp4"
    );
    expect(res.method).toBe("PUT");
    expect(res.headers).toEqual({ "Content-Type": "video/mp4" });
  });

  it("supports custom S3-compatible endpoint and CloudFront public base URL", () => {
    process.env.STORAGE_PROVIDER = "r2";
    process.env.STORAGE_REGION = "auto";
    process.env.STORAGE_BUCKET = "usool-media";
    process.env.STORAGE_ENDPOINT = "https://acct123.r2.cloudflarestorage.com/";
    process.env.STORAGE_PUBLIC_BASE_URL = "https://cdn.usoolschool.in/";
    process.env.STORAGE_ACCESS_KEY_ID = "R2KEY123";
    process.env.STORAGE_SECRET_ACCESS_KEY = "r2-secret-456";
    resetServerEnvCache();

    const res = createPresignedPutUrl({
      key: "hero/intro.mp4",
      contentType: "video/mp4",
    });

    const parsed = new URL(res.uploadUrl);
    expect(parsed.origin).toBe("https://acct123.r2.cloudflarestorage.com");
    expect(parsed.pathname).toBe("/usool-media/hero/intro.mp4");
    expect(res.publicUrl).toBe("https://cdn.usoolschool.in/hero/intro.mp4");
  });

  it("sanitizes filenames into safe storage keys under default and custom root prefixes", () => {
    resetServerEnvCache();
    expect(
      sanitizeStorageKey("C:\\fakepath\\My Lesson (Final)!.MP4", "courses", 12345)
    ).toBe("usool/courses/12345-my-lesson-final.mp4");

    process.env.STORAGE_ROOT_PREFIX = "/Usool Prod/Media/";
    resetServerEnvCache();
    expect(sanitizeStorageKey("Intro Video.mp4", "hero", 99)).toBe(
      "usool-prod/media/hero/99-intro-video.mp4"
    );

    process.env.STORAGE_ROOT_PREFIX = "";
    resetServerEnvCache();
    expect(sanitizeStorageKey("Thumb.webp", "thumbnails", 77)).toBe(
      "thumbnails/77-thumb.webp"
    );
  });
});
