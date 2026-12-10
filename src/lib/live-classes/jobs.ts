import { logger } from "@/lib/logger";
import { isEmailConfigured } from "@/lib/providers/messaging/email";
import { processDueLiveClassEmails } from "./emails";
import { isLiveClassPaymentConfigured, reconcileLiveClassPayments } from "./payments";

export function isLiveClassJobConfigured() {
  return isEmailConfigured() || isLiveClassPaymentConfigured();
}

export async function processLiveClassJobs() {
  const deadline = Date.now() + 18_000;
  await Promise.all([
    reconcileLiveClassPayments(deadline).catch(() => logger.warn("live_class.payments_job_failed")),
    processDueLiveClassEmails(deadline).catch(() => logger.warn("live_class.emails_job_failed")),
  ]);
}
