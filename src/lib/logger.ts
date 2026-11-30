const REDACT_KEYS = new Set([
  "email",
  "phone",
  "otp",
  "code",
  "token",
  "secret",
  "password",
  "authorization",
  "cookie",
]);

function sanitizeMeta(
  meta?: Record<string, unknown>
): Record<string, unknown> | undefined {
  if (!meta) return undefined;
  const clean: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(meta)) {
    if (REDACT_KEYS.has(key.toLowerCase())) {
      clean[key] = "[REDACTED]";
    } else {
      clean[key] = value;
    }
  }
  return clean;
}

export const logger = {
  info(event: string, meta?: Record<string, unknown>) {
    console.info(
      JSON.stringify({
        level: "info",
        event,
        timestamp: new Date().toISOString(),
        ...sanitizeMeta(meta),
      })
    );
  },
  warn(event: string, meta?: Record<string, unknown>) {
    console.warn(
      JSON.stringify({
        level: "warn",
        event,
        timestamp: new Date().toISOString(),
        ...sanitizeMeta(meta),
      })
    );
  },
  error(event: string, meta?: Record<string, unknown>) {
    console.error(
      JSON.stringify({
        level: "error",
        event,
        timestamp: new Date().toISOString(),
        ...sanitizeMeta(meta),
      })
    );
  },
};
