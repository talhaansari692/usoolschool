import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { guardProtectedApi } from "@/lib/auth/admin-guard";
import { jsonError } from "@/lib/security/http";
import {
  ALLOWED_UPLOAD_CONTENT_TYPES,
  ALLOWED_UPLOAD_FOLDERS,
  createPresignedPutUrl,
  getStorageConfig,
  isStorageConfigured,
  MAX_UPLOAD_BYTES,
  sanitizeStorageKey,
} from "@/lib/storage/s3";

const presignInputSchema = z.object({
  filename: z.string().trim().min(1, "Filename is required.").max(180),
  contentType: z.enum(ALLOWED_UPLOAD_CONTENT_TYPES, {
    error: "Unsupported file type. Upload MP4, WebM, OGG, PNG, JPG, WebP, or PDF.",
  }),
  folder: z.enum(ALLOWED_UPLOAD_FOLDERS).default("courses"),
  sizeBytes: z
    .number()
    .int()
    .positive()
    .max(MAX_UPLOAD_BYTES, "File exceeds the 500 MB upload limit.")
    .optional(),
});

export async function GET(req: NextRequest) {
  const guard = await guardProtectedApi(req, ["ADMIN", "INSTRUCTOR"], {
    requireDb: false,
  });
  if (!guard.ok) return guard.response;

  const cfg = getStorageConfig();
  return NextResponse.json({
    configured: isStorageConfigured(),
    provider: cfg.provider,
    bucket: cfg.bucket,
    rootPrefix: cfg.rootPrefix,
    region: cfg.region,
    publicBaseUrl: cfg.publicBaseUrl,
  });
}

export async function POST(req: NextRequest) {
  const guard = await guardProtectedApi(req, ["ADMIN", "INSTRUCTOR"], {
    requireDb: false,
  });
  if (!guard.ok) return guard.response;

  if (!isStorageConfigured()) {
    return jsonError(
      "S3 object storage is not configured. Add STORAGE_PROVIDER, STORAGE_REGION, STORAGE_BUCKET, STORAGE_ACCESS_KEY_ID, and STORAGE_SECRET_ACCESS_KEY to your environment variables.",
      503
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }

  const parsed = presignInputSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      parsed.error.issues[0]?.message ?? "Invalid upload request.",
      400
    );
  }

  const key = sanitizeStorageKey(parsed.data.filename, parsed.data.folder);
  const presigned = createPresignedPutUrl({
    key,
    contentType: parsed.data.contentType,
  });

  return NextResponse.json(presigned);
}
