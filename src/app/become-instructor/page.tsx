import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import { getActiveCategories } from "@/lib/catalog/repository";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/db/mongoose";
import { InstructorModel } from "@/lib/db/models/instructor";
import { PageHeroHeader } from "@/components/layout/page-hero-header";
import {
  InstructorOnboardingForm,
  type ExistingInstructorApplication,
} from "@/components/public/instructor-onboarding-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Become an Instructor",
  description:
    "Onboard as a practical skill instructor on Usool School and publish verified video courses.",
};

export default async function BecomeInstructorPage() {
  const [user, categories] = await Promise.all([
    getCurrentUser(),
    getActiveCategories(),
  ]);

  let existingApplication: ExistingInstructorApplication | null = null;

  if (user && isDatabaseConfigured()) {
    try {
      await connectToDatabase();
      const doc = await InstructorModel.findOne({
        $or: [{ userId: user.id }, { email: user.email }],
      }).lean();
      if (doc) {
        existingApplication = {
          id: String(doc._id),
          name: doc.name,
          role: doc.role,
          city: doc.city,
          specialty: doc.specialty,
          categorySlug: doc.categorySlug,
          bio: doc.bio,
          photoUrl: doc.photoUrl ?? "",
          sampleVideoUrl: doc.sampleVideoUrl ?? "",
          approvalStatus: doc.approvalStatus,
          reviewNotes: doc.reviewNotes ?? "",
        };
      }
    } catch {
      existingApplication = null;
    }
  }

  return (
    <div>
      <PageHeroHeader
        tone="blue"
        badge="Become a Trainer"
        title="Teach practical skills as a"
        highlight="real Doer."
        description="Submit your practitioner profile. Once verified by our Admin team, publish free or paid courses and host live workshops."
        maxWidthClass="max-w-3xl"
      />

      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        {!user ? (
          <Card className="glass-bento overflow-hidden">
            <div
              aria-hidden="true"
              className="h-1.5 w-full bg-gradient-to-r from-emerald-700 via-emerald-500 to-orange-500"
            />
            <CardHeader>
              <CardTitle>Sign in to start Instructor Onboarding</CardTitle>
              <CardDescription>
                Use your email to sign in with a quick 6-digit OTP, then submit your instructor profile for Admin verification.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="rounded-full" asChild>
                <Link href="/login?intent=instructor">
                  Sign in with Email OTP
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <InstructorOnboardingForm
            categories={categories}
            userName={user.name}
            userCity={user.city}
            userRole={user.role}
            existingApplication={existingApplication}
          />
        )}
      </div>
    </div>
  );
}
