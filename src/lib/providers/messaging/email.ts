import nodemailer from "nodemailer";
import { Resend } from "resend";
import { getServerEnv } from "@/lib/env";
import { BRAND } from "@/lib/brand";
import { logger } from "@/lib/logger";

function isSmtpConfigured(): boolean {
  const env = getServerEnv();
  return Boolean(env.SMTP_HOST && env.SMTP_HOST.trim().length > 0);
}

async function sendWithSmtp(params: {
  to: string;
  subject: string;
  text: string;
}): Promise<void> {
  const env = getServerEnv();
  const secure =
    env.SMTP_SECURE !== undefined
      ? env.SMTP_SECURE === "true"
      : env.SMTP_PORT === 465;

  const transporter = nodemailer.createTransport({
    host: env.SMTP_HOST!.trim(),
    port: env.SMTP_PORT,
    secure,
    ...(env.SMTP_USER && env.SMTP_PASS
      ? {
          auth: {
            user: env.SMTP_USER.trim(),
            pass: env.SMTP_PASS,
          },
        }
      : {}),
  });

  await transporter.sendMail({
    from: env.EMAIL_FROM,
    to: params.to,
    subject: params.subject,
    text: params.text,
  });
}

async function sendWithResend(params: {
  to: string;
  subject: string;
  text: string;
}): Promise<void> {
  const env = getServerEnv();
  const resend = new Resend(env.RESEND_API_KEY!);
  await resend.emails.send({
    from: env.EMAIL_FROM,
    to: params.to,
    subject: params.subject,
    text: params.text,
  });
}

export async function sendOtpEmail(params: {
  email: string;
  code: string;
  ttlMinutes: number;
}): Promise<{ delivered: boolean; devPreviewCode?: string }> {
  const env = getServerEnv();
  const subject = `${params.code} is your Usool School sign-in code`;
  const text = `Your Usool School verification code is ${params.code}. It expires in ${params.ttlMinutes} minutes.\n\nIf you did not request this code, you can safely ignore this email.\n\n— ${BRAND.name} (${BRAND.poweredByLabel} ${BRAND.parentName})`;

  if (isSmtpConfigured()) {
    await sendWithSmtp({ to: params.email, subject, text });
    logger.info("auth.otp.sent", { provider: "smtp" });
    return { delivered: true };
  }

  if (env.RESEND_API_KEY) {
    await sendWithResend({ to: params.email, subject, text });
    logger.info("auth.otp.sent", { provider: "resend" });
    return { delivered: true };
  }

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

export async function sendWelcomeEmail(params: {
  email: string;
  name: string;
  levelLabel: string;
}): Promise<void> {
  const env = getServerEnv();
  const subject = `Welcome to Usool School, ${params.name}!`;
  const text = `Namaste ${params.name},\n\nWelcome to Usool School (Powered by F2 Fintech). Your starting track is set to ${params.levelLabel}.\n\nExplore your recommended courses anytime from your dashboard.\n\nEducational note: ${BRAND.disclaimer}\n\n— Team Usool School`;

  if (isSmtpConfigured()) {
    await sendWithSmtp({ to: params.email, subject, text });
    logger.info("onboarding.welcome_email.sent", { provider: "smtp" });
    return;
  }

  if (env.RESEND_API_KEY) {
    await sendWithResend({ to: params.email, subject, text });
    logger.info("onboarding.welcome_email.sent", { provider: "resend" });
    return;
  }

  logger.info("onboarding.welcome_email.skipped_no_provider");
}
