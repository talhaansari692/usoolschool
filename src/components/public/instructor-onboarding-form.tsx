"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock, Loader2, ShieldAlert, Sparkles } from "lucide-react";
import type { CatalogCategory } from "@/lib/catalog/courses";
import type { InstructorApprovalStatus } from "@/lib/db/models/instructor";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export interface ExistingInstructorApplication {
  id: string;
  name: string;
  role: string;
  city: string;
  specialty: string;
  categorySlug: string;
  bio: string;
  photoUrl: string;
  sampleVideoUrl: string;
  approvalStatus: InstructorApprovalStatus;
  reviewNotes: string;
}

export function InstructorOnboardingForm({
  categories,
  userName,
  userCity,
  userRole,
  existingApplication,
}: {
  categories: CatalogCategory[];
  userName?: string;
  userCity?: string;
  userRole: string;
  existingApplication: ExistingInstructorApplication | null;
}) {
  const [application, setApplication] = useState<ExistingInstructorApplication | null>(
    existingApplication
  );
  const [name, setName] = useState(existingApplication?.name ?? userName ?? "");
  const [role, setRole] = useState(existingApplication?.role ?? "");
  const [city, setCity] = useState(existingApplication?.city ?? userCity ?? "");
  const [specialty, setSpecialty] = useState(existingApplication?.specialty ?? "");
  const [categorySlug, setCategorySlug] = useState(
    existingApplication?.categorySlug ?? categories[0]?.slug ?? "career-tech-skills"
  );
  const [bio, setBio] = useState(existingApplication?.bio ?? "");
  const [photoUrl, setPhotoUrl] = useState(existingApplication?.photoUrl ?? "");
  const [sampleVideoUrl, setSampleVideoUrl] = useState(
    existingApplication?.sampleVideoUrl ?? ""
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  if (userRole === "INSTRUCTOR" || userRole === "ADMIN" || application?.approvalStatus === "APPROVED") {
    return (
      <Card className="glass-bento overflow-hidden">
        <div
          aria-hidden="true"
          className="h-1.5 w-full bg-gradient-to-r from-emerald-700 via-emerald-500 to-orange-500"
        />
        <CardHeader>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-[var(--success)]" aria-hidden="true" />
            <CardTitle>You are onboarded as an Instructor</CardTitle>
          </div>
          <CardDescription>
            Create free or paid practical skill courses, upload videos to S3, and submit them for Admin verification.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild>
            <Link href="/instructor">Open Instructor Studio</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccessMsg("");
    try {
      const res = await fetch("/api/instructor/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          role,
          city,
          specialty,
          categorySlug,
          bio,
          photoUrl: photoUrl.trim() || undefined,
          sampleVideoUrl: sampleVideoUrl.trim() || undefined,
        }),
      });
      const data = (await res.json().catch(() => null)) as
        | { error?: string; application?: { id: string; approvalStatus: InstructorApprovalStatus; name: string } }
        | null;

      if (!res.ok) {
        setError(data?.error ?? "Could not submit your application.");
        return;
      }

      setApplication({
        id: data?.application?.id ?? "pending",
        name,
        role,
        city,
        specialty,
        categorySlug,
        bio,
        photoUrl,
        sampleVideoUrl,
        approvalStatus: data?.application?.approvalStatus ?? "PENDING",
        reviewNotes: "",
      });
      setSuccessMsg(
        "Application submitted! Our Admin team will review your profile and activate Instructor Studio access."
      );
    } catch {
      setError("Network error while submitting application.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      {application?.approvalStatus === "PENDING" && (
        <div className="flex items-start gap-3 rounded-xl border border-[var(--warning-border)] bg-[var(--warning-bg)] p-4 text-sm text-[var(--warning)]">
          <Clock className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">Application under Admin review</p>
            <p className="mt-0.5 text-xs">
              You can update your details below if needed while our team reviews your profile.
            </p>
          </div>
        </div>
      )}

      {application?.approvalStatus === "REJECTED" && (
        <div className="flex items-start gap-3 rounded-xl border border-[var(--error-border)] bg-[var(--error-bg)] p-4 text-sm text-[var(--error)]">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">Application needs updates</p>
            <p className="mt-0.5 text-xs">
              {application.reviewNotes || "Please refine your bio or sample skill video link and resubmit."}
            </p>
          </div>
        </div>
      )}

      <Card className="glass-bento overflow-hidden">
        <div
          aria-hidden="true"
          className="h-1.5 w-full bg-gradient-to-r from-emerald-700 via-emerald-500 to-orange-500"
        />
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <Badge className="gap-1">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              Instructor Onboarding
            </Badge>
            {application && (
              <Badge variant={application.approvalStatus === "REJECTED" ? "outline" : "warning"}>
                {application.approvalStatus}
              </Badge>
            )}
          </div>
          <CardTitle className="mt-2">Apply to teach practical skills on Usool School</CardTitle>
          <CardDescription>
            Share your real-world expertise. Once approved by an Admin, you can upload free or paid skill videos.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1 text-xs font-medium text-[var(--ink-secondary)]">
                Full name *
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Aarav Mehta"
                  className="mt-1 h-10 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--ink-primary)]"
                />
              </label>
              <label className="space-y-1 text-xs font-medium text-[var(--ink-secondary)]">
                Current role / profession *
                <input
                  required
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="e.g. Senior Excel & BI Practitioner"
                  className="mt-1 h-10 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--ink-primary)]"
                />
              </label>
              <label className="space-y-1 text-xs font-medium text-[var(--ink-secondary)]">
                City *
                <input
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Noida"
                  className="mt-1 h-10 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--ink-primary)]"
                />
              </label>
              <label className="space-y-1 text-xs font-medium text-[var(--ink-secondary)]">
                Primary category *
                <select
                  value={categorySlug}
                  onChange={(e) => setCategorySlug(e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--ink-primary)]"
                >
                  {categories.map((cat) => (
                    <option key={cat.slug} value={cat.slug}>
                      {cat.nameEn}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="block space-y-1 text-xs font-medium text-[var(--ink-secondary)]">
              Practical skill specialty *
              <input
                required
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                placeholder="e.g. Practical Excel Automation, GST Filing & Tally"
                className="mt-1 h-10 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--ink-primary)]"
              />
            </label>

            <label className="block space-y-1 text-xs font-medium text-[var(--ink-secondary)]">
              Short teaching bio (practical background) *
              <textarea
                required
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell learners what real-world work you do and how you teach without fluff."
                className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] p-3 text-sm text-[var(--ink-primary)]"
              />
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1 text-xs font-medium text-[var(--ink-secondary)]">
                Profile photo URL (optional)
                <input
                  value={photoUrl}
                  onChange={(e) => setPhotoUrl(e.target.value)}
                  placeholder="https://..."
                  className="mt-1 h-10 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--ink-primary)]"
                />
              </label>
              <label className="space-y-1 text-xs font-medium text-[var(--ink-secondary)]">
                Sample skill video URL (optional)
                <input
                  value={sampleVideoUrl}
                  onChange={(e) => setSampleVideoUrl(e.target.value)}
                  placeholder="https://... (YouTube, Vimeo, or MP4)"
                  className="mt-1 h-10 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--ink-primary)]"
                />
              </label>
            </div>

            {error && (
              <p className="rounded-lg bg-[var(--error-bg)] px-3 py-2 text-xs text-[var(--error)]">
                {error}
              </p>
            )}
            {successMsg && (
              <p className="rounded-lg bg-[var(--success-bg)] px-3 py-2 text-xs text-[var(--success)]">
                {successMsg}
              </p>
            )}

            <Button type="submit" className="rounded-full px-6" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Submitting...
                </>
              ) : application ? (
                "Update & Resubmit Application"
              ) : (
                "Submit Instructor Application"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
