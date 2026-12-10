import { isDatabaseConfigured } from "@/lib/db/mongoose";
import { getServerEnv } from "@/lib/env";
import { logger } from "@/lib/logger";
import { isLiveClassJobConfigured, processLiveClassJobs } from "./jobs";

declare global {
  var liveClassEmailPoller: ReturnType<typeof setInterval> | undefined;
}

export function startLiveClassEmailPolling() {
  const env = getServerEnv();
  const enabled = env.LIVE_CLASS_EMAIL_POLLING === "true"
    || (env.NODE_ENV === "development" && env.LIVE_CLASS_EMAIL_POLLING !== "false");
  if (!enabled || !isDatabaseConfigured() || !isLiveClassJobConfigured() || globalThis.liveClassEmailPoller) return;

  let running = false;
  globalThis.liveClassEmailPoller = setInterval(async () => {
    if (running) return;
    running = true;
    try {
      await processLiveClassJobs();
    } catch {
      logger.warn("live_class.email_poll_failed");
    } finally {
      running = false;
    }
  }, 30_000);
  globalThis.liveClassEmailPoller.unref();
}
