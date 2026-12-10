import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { recommendCoursesForProfile } from "@/lib/catalog/repository";
import { PageHeroHeader } from "@/components/layout/page-hero-header";
import { OnboardingWizard } from "@/components/auth/onboarding-wizard";
import { getLiveClassReturn, liveClassLoginHref } from "@/lib/live-classes/schedule";

export const metadata: Metadata = {
  title: "Onboarding",
  description: "Personalize your Usool School learning path.",
};

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; session?: string }>;
}) {
  const [user, params] = await Promise.all([getCurrentUser(), searchParams]);
  const liveClass = getLiveClassReturn(params);
  if (!user) {
    redirect(liveClass ? liveClassLoginHref(params.session) : "/login");
  }
  if (user.role === "INSTRUCTOR") {
    redirect("/instructor");
  }
  if (user.accountIntent === "INSTRUCTOR") {
    redirect("/become-instructor");
  }

  const recommended = recommendCoursesForProfile(
    user.goals,
    user.literacyLevel
  );

  return (
    <div>
      <PageHeroHeader
        badge="Learner Onboarding"
        title="Personalize your"
        highlight="learning path."
        description="Tell us your goals and preferred language so we can surface the most practical lessons first."
        maxWidthClass="max-w-5xl"
      />
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <OnboardingWizard
          initialUser={user}
          dashboardHref={liveClass}
          initialRecommendations={recommended.map((c) => ({
            slug: c.slug,
            titleEn: c.titleEn,
            subtitleEn: c.subtitleEn,
            level: c.level,
            isFree: c.isFree,
            pricePaise: c.pricePaise,
            totalDurationMin: c.totalDurationMin,
          }))}
        />
      </div>
    </div>
  );
}
