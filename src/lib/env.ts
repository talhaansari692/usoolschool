import { z } from "zod";

const serverEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
  NEXT_PUBLIC_APP_NAME: z.string().default("Usool School"),
  DATABASE_URL: z.string().optional(),
  AUTH_SECRET: z.string().optional(),
  AUTH_GOOGLE_ID: z.string().optional(),
  AUTH_GOOGLE_SECRET: z.string().optional(),
  OTP_HMAC_SECRET: z.string().optional(),
  OTP_TTL_MINUTES: z.coerce.number().int().positive().default(10),
  VOD_PROVIDER: z.enum(["mux", "bunny"]).default("mux"),
  LIVE_PROVIDER: z.enum(["livekit", "100ms"]).default("livekit"),
  STORAGE_PROVIDER: z.enum(["r2", "s3"]).default("r2"),
  STORAGE_ENDPOINT: z.string().optional(),
  STORAGE_REGION: z.string().default("ap-south-1"),
  STORAGE_BUCKET: z.string().default("usool-school-assets"),
  STORAGE_ROOT_PREFIX: z.string().default("usool"),
  STORAGE_ACCESS_KEY_ID: z.string().optional(),
  STORAGE_SECRET_ACCESS_KEY: z.string().optional(),
  STORAGE_PUBLIC_BASE_URL: z.string().optional(),
  JOBS_PROVIDER: z.enum(["bullmq", "inngest"]).default("bullmq"),
  MESSAGING_PROVIDER: z.enum(["console", "msg91", "gupshup", "twilio"]).default("console"),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_SECURE: z.enum(["true", "false"]).optional(),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  LIVE_CLASS_EMAIL_JOB_SECRET: z.string().optional(),
  LIVE_CLASS_EMAIL_POLLING: z.enum(["true", "false", ""]).optional(),
  RESEND_API_KEY: z.string().optional(),
  EMAIL_FROM: z.string().default("Usool School <noreply@usoolschool.in>"),
  RAZORPAY_KEY_ID: z.string().optional(),
  RAZORPAY_KEY_SECRET: z.string().optional(),
  RAZORPAY_WEBHOOK_SECRET: z.string().optional(),
  COMPANY_LEGAL_NAME: z.string().default("F2 Fintech Private Limited"),
  ADMIN_EMAILS: z.string().optional(),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cachedEnv: ServerEnv | null = null;

export function getServerEnv(): ServerEnv {
  if (!cachedEnv) {
    cachedEnv = serverEnvSchema.parse(process.env);
  }
  return cachedEnv;
}

export function resetServerEnvCache() {
  cachedEnv = null;
}
