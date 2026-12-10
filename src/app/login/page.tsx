import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { EmailOtpAuth } from "@/components/auth/email-otp-auth";
import { getLiveClassReturn, liveClassOnboardingHref } from "@/lib/live-classes/schedule";

export const metadata: Metadata = {
  title: "Sign In",
  description:
    "Sign in or create your Usool School account with a 6-digit Email OTP. Powered by F2 Fintech.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ intent?: string; next?: string; session?: string }>;
}) {
  const [user, params] = await Promise.all([getCurrentUser(), searchParams]);
  const liveClass = getLiveClassReturn(params);
  const onboardingHref = liveClassOnboardingHref(params);
  if (user) {
    if (liveClass) redirect(liveClass);
    if (user.role === "INSTRUCTOR") {
      redirect("/instructor");
    }
    if (user.accountIntent === "INSTRUCTOR") {
      redirect("/become-instructor");
    }
    redirect(user.onboardingCompleted ? "/dashboard" : onboardingHref);
  }

  const initialIntent =
    params.intent?.toLowerCase() === "instructor" ? "INSTRUCTOR" : "LEARNER";

  return (
    <div data-tone="blue" className="editorial-panel">
      <div className="mx-auto grid min-h-[75dvh] max-w-6xl place-items-center gap-9 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div aria-hidden="true" className="relative hidden aspect-[3/2] w-full max-w-103 rounded-t-full bg-[#112f27] lg:block">
          <Image src="/images/editorial-growth-steps.webp" alt="" fill sizes="(min-width: 1024px) 415px, 1px" className="learning-illustration object-contain" />
        </div>
        <EmailOtpAuth initialIntent={initialIntent} dashboardHref={liveClass} onboardingHref={onboardingHref} />
      </div>
    </div>
  );
}
