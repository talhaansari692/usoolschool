import { Resend } from "resend";
import { getServerEnv } from "@/lib/env";
import { BRAND } from "@/lib/brand";
import { logger } from "@/lib/logger";

export async function sendOtpEmail(params: {
  email: string;
  code: string;
  ttlMinutes: number;
}): Promise<{ delivered: boolean; devPreviewCode?: string }> {
  const env = getServerEnv();

  if (!env.RESEND_API_KEY) {
    logger.info("auth.otp.dev_fallback", {
      ttlMinutes: params.ttlMinutes,
    });
    if (env.NODE_ENV === "development") {
      console.info(
        `[DEV EMAIL OTP] ${params.email} -> ${params.code} (expires in ${params.ttlMinutes}m)`
      );
      return { delivered: true, devPreviewCode: params.code };
    }
    return { delivered: false };
  }

  const resend = new Resend(env.RESEND_API_KEY);
  await resend.emails.send({
    from: env.EMAIL_FROM,
    to: params.email,
    subject: `${params.code} is your Usool School sign-in code`,
    text: `Your Usool School verification code is ${params.code}. It expires in ${params.ttlMinutes} minutes.\n\nIf you did not request this code, you can safely ignore this email.\n\n— ${BRAND.name} (${BRAND.poweredByLabel} ${BRAND.parentName})`,
  });

  logger.info("auth.otp.sent", { provider: "resend" });
  return { delivered: true };
}

export async function sendWelcomeEmail(params: {
  email: string;
  name: string;
  levelLabel: string;
}): Promise<void> {
  const env = getServerEnv();

  if (!env.RESEND_API_KEY) {
    logger.info("onboarding.welcome_email.skipped_no_key");
    return;
  }

  const resend = new Resend(env.RESEND_API_KEY);
  await resend.emails.send({
    from: env.EMAIL_FROM,
    to: params.email,
    subject: `Welcome to Usool School, ${params.name}!`,
    text: `Namaste ${params.name},\n\nWelcome to Usool School (Powered by F2 Fintech). Your starting track is set to ${params.levelLabel}.\n\nExplore your recommended courses anytime from your dashboard.\n\nEducational note: ${BRAND.disclaimer}\n\n— Team Usool School`,
  });

  logger.info("onboarding.welcome_email.sent", { provider: "resend" });
}
