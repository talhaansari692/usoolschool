import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { EmailOtpAuth } from "@/components/auth/email-otp-auth";

export const metadata: Metadata = {
  title: "Sign In",
  description:
    "Sign in or create your Usool School account with a 6-digit Email OTP. Powered by F2 Fintech.",
};

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) {
    redirect(user.onboardingCompleted ? "/dashboard" : "/onboarding");
  }

  return (
    <div className="mx-auto flex min-h-[75dvh] max-w-7xl items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <EmailOtpAuth />
    </div>
  );
}
