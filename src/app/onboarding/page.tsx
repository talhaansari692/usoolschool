import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { recommendCoursesForProfile } from "@/lib/catalog/repository";
import { OnboardingWizard } from "@/components/auth/onboarding-wizard";

export const metadata: Metadata = {
  title: "Onboarding",
  description: "Personalize your Usool School learning path.",
};

export default async function OnboardingPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const recommended = recommendCoursesForProfile(
    user.goals,
    user.literacyLevel
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <OnboardingWizard
        initialUser={user}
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
  );
}
