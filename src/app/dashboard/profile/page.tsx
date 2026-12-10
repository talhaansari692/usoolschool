import type { Metadata } from "next";
import Link from "next/link";
import { DashboardHeading } from "@/components/dashboard/learning-panels";
import { LogoutButton } from "@/components/dashboard/logout-button";
import { ProfileForm } from "@/components/dashboard/profile-form";
import { Button } from "@/components/ui/button";
import { getDashboardUser } from "@/lib/dashboard/learning";
import { ONBOARDING_GOALS } from "@/lib/onboarding/assessment";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const user = await getDashboardUser();
  const goals = user.goals.map((id) => ONBOARDING_GOALS.find((goal) => goal.id === id)?.label ?? id.replaceAll("-", " "));
  const instructorIntent = user.accountIntent === "INSTRUCTOR";

  return (
    <div className="max-w-4xl space-y-7">
      <DashboardHeading tone="linen" title="Profile" description="Manage your personal details and learning preferences.">
        <LogoutButton />
      </DashboardHeading>
      <ProfileForm
        name={user.name ?? ""}
        email={user.email}
        city={user.city ?? ""}
        occupation={user.occupation ?? ""}
        preferredLanguage={user.preferredLanguage}
      />
      <section aria-labelledby="learning-profile" className="space-y-4 rounded-2xl border border-border-subtle bg-surface p-5 sm:p-6">
        <h2 id="learning-profile" className="font-heading text-base font-semibold">Learning profile</h2>
        <dl className="space-y-3 text-sm">
          <div>
            <dt className="font-semibold">Learning level</dt>
            <dd className="mt-1 capitalize text-ink-muted">{user.literacyLevel?.toLowerCase() ?? "Not set"}</dd>
          </div>
          <div>
            <dt className="font-semibold">Your goals</dt>
            <dd className="mt-1 text-ink-muted">
              {goals.length > 0 ? (
                <ul className="list-disc space-y-1 pl-5">{goals.map((goal, index) => <li key={index}>{goal}</li>)}</ul>
              ) : "No goals set yet."}
            </dd>
          </div>
        </dl>
        {!user.onboardingCompleted && (
          <Button variant="secondary" asChild>
            <Link href={instructorIntent ? "/become-instructor" : "/onboarding"}>
              {instructorIntent ? "Finish instructor setup" : "Finish setting up your profile"}
            </Link>
          </Button>
        )}
      </section>
      {user.role === "LEARNER" && !instructorIntent && (
        <Link href="/become-instructor" className="inline-flex text-sm font-semibold text-accent-ink hover:underline">Teach on Usool School</Link>
      )}
    </div>
  );
}
