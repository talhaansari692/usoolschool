import { createHash, createHmac } from "node:crypto";
import { getServerEnv } from "@/lib/env";

export const ALLOWED_UPLOAD_FOLDERS = [
  "courses",
  "thumbnails",
  "hero",
  "certificates",
  "assets",
] as const;

export type UploadFolder = (typeof ALLOWED_UPLOAD_FOLDERS)[number];

export const ALLOWED_UPLOAD_CONTENT_TYPES = [
  "video/mp4",
  "video/webm",
  "video/ogg",
  "image/png",
  "image/jpeg",
  "image/webp",
  "application/pdf",
] as const;

export const MAX_UPLOAD_BYTES = 500 * 1024 * 1024; // 500 MB

export interface StorageConfig {
  provider: "s3" | "r2";
  region: string;
  bucket: string;
  rootPrefix: string;
  endpoint: string;
  accessKeyId: string;
  secretAccessKey: string;
  publicBaseUrl: string;
  usePathStyle: boolean;
}

function encodeRfc3986(value: string): string {
  return encodeURIComponent(value).replace(
    /[!'()*]/g,
    (ch) => `%${ch.charCodeAt(0).toString(16).toUpperCase()}`
  );
}

function hmacSha256(key: string | Buffer, data: string): Buffer {
  return createHmac("sha256", key).update(data, "utf8").digest();
}

function sha256Hex(data: string): string {
  return createHash("sha256").update(data, "utf8").digest("hex");
}

function trimTrailingSlash(url: string): string {
  return url.replace(/\/+$/, "");
}

/**
 * Normalizes an optional S3/R2 root folder prefix (e.g. "/usool/" -> "usool").
 */
export function normalizeStoragePrefix(rawPrefix?: string): string {
  if (!rawPrefix) return "";
  return rawPrefix
    .trim()
    .replace(/\\/g, "/")
    .split("/")
    .map((seg) =>
      seg
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-_]+/g, "-")
        .replace(/^-+|-+$/g, "")
    )
    .filter(Boolean)
    .join("/");
}

/**
 * Resolves S3 / R2 object storage configuration from server environment variables.
 */
export function getStorageConfig(): StorageConfig {
  const env = getServerEnv();
  const provider = env.STORAGE_PROVIDER;
  const bucket = (env.STORAGE_BUCKET || "usool-school-assets").trim();
  const rootPrefix = normalizeStoragePrefix(env.STORAGE_ROOT_PREFIX);
  const rawRegion = (env.STORAGE_REGION || "").trim();
  const region =
    provider === "s3" && (!rawRegion || rawRegion === "auto")
      ? "ap-south-1"
      : rawRegion || "ap-south-1";

  const customEndpoint = env.STORAGE_ENDPOINT?.trim()
    ? trimTrailingSlash(env.STORAGE_ENDPOINT.trim())
    : "";

  const defaultS3Base = `https://${bucket}.s3.${region}.amazonaws.com`;
  const endpoint = customEndpoint || defaultS3Base;
  const usePathStyle = Boolean(customEndpoint);

  const publicBaseUrl = env.STORAGE_PUBLIC_BASE_URL?.trim()
    ? trimTrailingSlash(env.STORAGE_PUBLIC_BASE_URL.trim())
    : customEndpoint
      ? `${customEndpoint}/${bucket}`
      : defaultS3Base;

  return {
    provider,
    region,
    bucket,
    rootPrefix,
    endpoint,
    accessKeyId: env.STORAGE_ACCESS_KEY_ID?.trim() ?? "",
    secretAccessKey: env.STORAGE_SECRET_ACCESS_KEY?.trim() ?? "",
    publicBaseUrl,
    usePathStyle,
  };
}

/**
 * Returns true when S3/R2 credentials and bucket are configured.
 */
export function isStorageConfigured(): boolean {
  const cfg = getStorageConfig();
  return Boolean(
    cfg.accessKeyId &&
      cfg.secretAccessKey &&
      cfg.bucket &&
      (cfg.provider === "s3" || cfg.usePathStyle)
  );
}

/**
 * Builds a safe, collision-resistant object key under the configured root prefix and folder.
 */
export function sanitizeStorageKey(
  filename: string,
  folder: UploadFolder = "courses",
  nowMs = Date.now(),
  rootPrefix?: string
): string {
  const baseName = filename.split(/[/\\]/).pop() ?? "upload.bin";
  const lastDot = baseName.lastIndexOf(".");
  const rawStem = lastDot > 0 ? baseName.slice(0, lastDot) : baseName;
  const rawExt = lastDot > 0 ? baseName.slice(lastDot + 1) : "";

  const safeStem =
    rawStem
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 64) || "file";

  const safeExt = rawExt.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 10);
  const resolvedPrefix =
    rootPrefix !== undefined
      ? normalizeStoragePrefix(rootPrefix)
      : getStorageConfig().rootPrefix;
  const folderPath = resolvedPrefix ? `${resolvedPrefix}/${folder}` : folder;

  return safeExt
    ? `${folderPath}/${nowMs}-${safeStem}.${safeExt}`
    : `${folderPath}/${nowMs}-${safeStem}`;
}

export interface PresignedUploadResult {
  uploadUrl: string;
  publicUrl: string;
  key: string;
  method: "PUT";
  headers: { "Content-Type": string };
  expiresIn: number;
}

/**
 * Generates an AWS Signature V4 presigned PUT URL for direct browser-to-S3 uploads.
 */
export function createPresignedPutUrl(options: {
  key: string;
  contentType: string;
  expiresInSeconds?: number;
  now?: Date;
}): PresignedUploadResult {
  const cfg = getStorageConfig();
  if (!isStorageConfigured()) {
    throw new Error(
      "Object storage is not configured. Set STORAGE_ACCESS_KEY_ID, STORAGE_SECRET_ACCESS_KEY, and STORAGE_BUCKET."
    );
  }

  const expiresIn = Math.min(Math.max(options.expiresInSeconds ?? 900, 60), 3600);
  const now = options.now ?? new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);

  const cleanKey = options.key.replace(/^\/+/, "");
  const baseUrl = new URL(cfg.endpoint);
  const host = baseUrl.host;
  const basePath = baseUrl.pathname.replace(/\/+$/, "");

  const objectPath = cfg.usePathStyle
    ? `${basePath}/${cfg.bucket}/${cleanKey}`
    : `${basePath}/${cleanKey}`;

  const canonicalUri =
    "/" +
    objectPath
      .split("/")
      .filter(Boolean)
      .map(encodeRfc3986)
      .join("/");

  const credentialScope = `${dateStamp}/${cfg.region}/s3/aws4_request`;
  const queryParams: Record<string, string> = {
    "X-Amz-Algorithm": "AWS4-HMAC-SHA256",
    "X-Amz-Credential": `${cfg.accessKeyId}/${credentialScope}`,
    "X-Amz-Date": amzDate,
    "X-Amz-Expires": String(expiresIn),
    "X-Amz-SignedHeaders": "content-type;host",
  };

  const canonicalQueryString = Object.entries(queryParams)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${encodeRfc3986(k)}=${encodeRfc3986(v)}`)
    .join("&");

  const canonicalHeaders = `content-type:${options.contentType}\nhost:${host}\n`;
  const canonicalRequest = [
    "PUT",
    canonicalUri,
    canonicalQueryString,
    canonicalHeaders,
    "content-type;host",
    "UNSIGNED-PAYLOAD",
  ].join("\n");

  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join("\n");

  const kDate = hmacSha256(`AWS4${cfg.secretAccessKey}`, dateStamp);
  const kRegion = hmacSha256(kDate, cfg.region);
  const kService = hmacSha256(kRegion, "s3");
  const kSigning = hmacSha256(kService, "aws4_request");
  const signature = hmacSha256(kSigning, stringToSign).toString("hex");

  const uploadUrl = `${baseUrl.origin}${canonicalUri}?${canonicalQueryString}&X-Amz-Signature=${signature}`;
  const publicUrl = `${cfg.publicBaseUrl}/${cleanKey}`;

  return {
    uploadUrl,
    publicUrl,
    key: cleanKey,
    method: "PUT",
    headers: { "Content-Type": options.contentType },
    expiresIn,
  };
}
