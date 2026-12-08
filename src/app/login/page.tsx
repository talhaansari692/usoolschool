import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { EmailOtpAuth } from "@/components/auth/email-otp-auth";

export const metadata: Metadata = {
  title: "Sign In",
  description:
    "Sign in or create your Usool School account with a 6-digit Email OTP. Powered by F2 Fintech.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ intent?: string }>;
}) {
  const [user, params] = await Promise.all([getCurrentUser(), searchParams]);
  if (user) {
    if (user.role === "INSTRUCTOR") {
      redirect("/instructor");
    }
    if (user.accountIntent === "INSTRUCTOR") {
      redirect("/become-instructor");
    }
    redirect(user.onboardingCompleted ? "/dashboard" : "/onboarding");
  }

  const initialIntent =
    params.intent?.toLowerCase() === "instructor" ? "INSTRUCTOR" : "LEARNER";

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-[#fafcf9] via-white to-[#eef7f1] dark:from-[#071510] dark:via-[#0b1915] dark:to-[#0d1f18]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-1/4 h-72 w-72 rounded-full bg-emerald-200/35 blur-3xl dark:bg-emerald-900/25"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/4 h-64 w-64 rounded-full bg-orange-200/25 blur-3xl dark:bg-amber-900/15"
      />
      <div className="relative mx-auto flex min-h-[78dvh] max-w-7xl items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        <EmailOtpAuth initialIntent={initialIntent} />
      </div>
    </div>
  );
}
