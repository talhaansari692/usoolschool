"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import type { AuthenticatedUser } from "@/lib/auth/session";
import {
  LITERACY_QUESTIONS,
  ONBOARDING_GOALS,
} from "@/lib/onboarding/assessment";
import { formatRupeesFromPaise } from "@/lib/catalog/courses";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface RecommendedSummary {
  slug: string;
  titleEn: string;
  subtitleEn: string;
  level: string;
  isFree: boolean;
  pricePaise: number;
  totalDurationMin: number;
}

export function OnboardingWizard({
  initialUser,
  initialRecommendations,
  dashboardHref = "/dashboard",
}: {
  initialUser: AuthenticatedUser;
  initialRecommendations: RecommendedSummary[];
  dashboardHref?: string;
}) {
  const router = useRouter();
  const initialStep = Math.min(Math.max(initialUser.onboardingStep + 1, 1), 4);
  const [step, setStep] = useState<number>(initialStep);
  const [name, setName] = useState(initialUser.name ?? "");
  const [city, setCity] = useState(initialUser.city ?? "");
  const [occupation, setOccupation] = useState(initialUser.occupation ?? "");
  const [ageGroup, setAgeGroup] = useState(initialUser.ageGroup ?? "25-34");
  const [preferredLanguage, setPreferredLanguage] = useState<"EN" | "HI">(
    initialUser.preferredLanguage
  );
  const [goals, setGoals] = useState<string[]>(initialUser.goals);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [recommendations, setRecommendations] = useState<RecommendedSummary[]>(
    initialRecommendations
  );
  const [literacyLevel, setLiteracyLevel] = useState<string>(
    initialUser.literacyLevel ?? "BEGINNER"
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function toggleGoal(id: string) {
    setGoals((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  async function persistStep(
    nextStep: number,
    options: { complete?: boolean; includeAnswers?: boolean } = {}
  ) {
    setSaving(true);
    setError(null);

    try {
      const res = await fetch("/api/onboarding", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          step: nextStep - 1,
          ...(name.trim().length >= 2 ? { name: name.trim() } : {}),
          city: city.trim(),
          occupation: occupation.trim(),
          ageGroup,
          preferredLanguage,
          goals,
          ...(options.includeAnswers ? { answers } : {}),
          complete: Boolean(options.complete),
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        literacyLevel?: string;
        recommendedCourses?: RecommendedSummary[];
      };

      if (!res.ok) {
        setError(data.error ?? "Could not save your progress.");
        return;
      }

      if (data.literacyLevel) {
        setLiteracyLevel(data.literacyLevel);
      }
      if (data.recommendedCourses) {
        setRecommendations(data.recommendedCourses);
      }

      if (options.complete) {
        setStep(4);
      } else {
        setStep(nextStep);
      }
    } catch {
      setError("Network error while saving onboarding progress.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Progress bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-medium text-[var(--ink-muted)]">
          <span>Step {step} of 4</span>
          <span>{Math.round((step / 4) * 100)}% complete</span>
        </div>
        <div className="h-2.5 overflow-hidden rounded-full bg-[var(--bg-surface-muted)]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-700 via-emerald-500 to-orange-500 transition-all duration-300"
            style={{ width: `${(step / 4) * 100}%` }}
          />
        </div>
      </div>

      {step === 1 && (
        <Card>
          <CardHeader>
            <Badge className="w-fit">Profile</Badge>
            <CardTitle className="mt-2 text-2xl">
              Tell us a little about yourself
            </CardTitle>
            <CardDescription>
              This helps us show examples in your preferred language and context.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="ob-name"
                  className="mb-1.5 block text-sm font-medium"
                >
                  Full name
                </label>
                <input
                  id="ob-name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="h-11 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 text-sm"
                />
              </div>
              <div>
                <label
                  htmlFor="ob-city"
                  className="mb-1.5 block text-sm font-medium"
                >
                  City / Town
                </label>
                <input
                  id="ob-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g., Jaipur, Pune, Noida"
                  className="h-11 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 text-sm"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="ob-occupation"
                  className="mb-1.5 block text-sm font-medium"
                >
                  Occupation
                </label>
                <select
                  id="ob-occupation"
                  value={occupation}
                  onChange={(e) => setOccupation(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm"
                >
                  <option value="">Select</option>
                  <option value="Student">Student</option>
                  <option value="Salaried">Salaried</option>
                  <option value="Small Business / MSME">
                    Small Business / MSME
                  </option>
                  <option value="Freelancer">Freelancer</option>
                  <option value="Homemaker">Homemaker</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="ob-age"
                  className="mb-1.5 block text-sm font-medium"
                >
                  Age group
                </label>
                <select
                  id="ob-age"
                  value={ageGroup}
                  onChange={(e) => setAgeGroup(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm"
                >
                  <option value="18-24">18–24</option>
                  <option value="25-34">25–34</option>
                  <option value="35-44">35–44</option>
                  <option value="45+">45+</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="ob-lang"
                  className="mb-1.5 block text-sm font-medium"
                >
                  Preferred language
                </label>
                <select
                  id="ob-lang"
                  value={preferredLanguage}
                  onChange={(e) =>
                    setPreferredLanguage(e.target.value as "EN" | "HI")
                  }
                  className="h-11 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm"
                >
                  <option value="EN">English</option>
                  <option value="HI">हिन्दी (Hindi)</option>
                </select>
              </div>
            </div>

            {error && (
              <p role="alert" className="text-xs font-medium text-[var(--error)]">
                {error}
              </p>
            )}

            <div className="flex items-center justify-between pt-2">
              <Button
                type="button"
                variant="ghost"
                disabled={saving}
                onClick={() => persistStep(2)}
              >
                Skip for now
              </Button>
              <Button
                type="button"
                disabled={saving || name.trim().length < 2}
                onClick={() => persistStep(2)}
              >
                {saving ? "Saving..." : "Continue"}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 2 && (
        <Card>
          <CardHeader>
            <Badge className="w-fit">Goals</Badge>
            <CardTitle className="mt-2 text-2xl">
              What do you want to focus on first?
            </CardTitle>
            <CardDescription>
              Pick one or more goals to personalize your recommendations.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              {ONBOARDING_GOALS.map((goal) => {
                const selected = goals.includes(goal.id);
                return (
                  <button
                    key={goal.id}
                    type="button"
                    onClick={() => toggleGoal(goal.id)}
                    className={`flex cursor-pointer items-center justify-between rounded-xl border p-4 text-left text-sm font-medium transition-colors ${
                      selected
                        ? "border-[var(--primary)] bg-[var(--accent-surface)] text-[var(--accent-ink)]"
                        : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
                    }`}
                  >
                    <span>{goal.label}</span>
                    {selected && (
                      <CheckCircle2
                        className="h-4 w-4 shrink-0 text-[var(--primary)]"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {error && (
              <p role="alert" className="text-xs font-medium text-[var(--error)]">
                {error}
              </p>
            )}

            <div className="flex items-center justify-between pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setStep(1)}
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back
              </Button>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  disabled={saving}
                  onClick={() => persistStep(3)}
                >
                  Skip
                </Button>
                <Button
                  type="button"
                  disabled={saving}
                  onClick={() => persistStep(3)}
                >
                  Continue
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 3 && (
        <Card>
          <CardHeader>
            <Badge className="w-fit">Optional 5-Question Check</Badge>
            <CardTitle className="mt-2 text-2xl">
              Quick starting-level check
            </CardTitle>
            <CardDescription>
              Not an exam — just helps pick beginner vs. intermediate courses.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {LITERACY_QUESTIONS.map((q, idx) => (
              <fieldset key={q.id} className="space-y-2.5">
                <legend className="text-sm font-semibold text-[var(--ink-primary)]">
                  {idx + 1}. {q.prompt}
                </legend>
                <div className="space-y-2">
                  {q.options.map((opt) => (
                    <label
                      key={opt.id}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm ${
                        answers[q.id] === opt.id
                          ? "border-[var(--primary)] bg-[var(--accent-surface)]"
                          : "border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
                      }`}
                    >
                      <input
                        type="radio"
                        name={q.id}
                        value={opt.id}
                        checked={answers[q.id] === opt.id}
                        onChange={() =>
                          setAnswers((prev) => ({ ...prev, [q.id]: opt.id }))
                        }
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}

            {error && (
              <p role="alert" className="text-xs font-medium text-[var(--error)]">
                {error}
              </p>
            )}

            <div className="flex items-center justify-between pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setStep(2)}
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back
              </Button>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  disabled={saving}
                  onClick={() => persistStep(4, { complete: true })}
                >
                  Skip check
                </Button>
                <Button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    persistStep(4, { complete: true, includeAnswers: true })
                  }
                >
                  {saving ? "Finishing..." : "See my recommendations"}
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 4 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <Badge variant="success">Onboarding Complete</Badge>
              <Badge variant="outline" className="capitalize">
                Starting track: {literacyLevel.toLowerCase()}
              </Badge>
            </div>
            <CardTitle className="mt-2 text-2xl">
              Your recommended courses, {name || "Learner"}
            </CardTitle>
            <CardDescription>
              Pick any course below to start right away or open your dashboard.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              {recommendations.map((course) => (
                <div
                  key={course.slug}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="font-semibold text-[var(--ink-primary)]">
                      {course.titleEn}
                    </p>
                    <p className="text-xs text-[var(--ink-muted)]">
                      {course.subtitleEn}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Badge variant={course.isFree ? "success" : "outline"}>
                      {formatRupeesFromPaise(course.pricePaise)}
                    </Badge>
                    <Button size="sm" asChild>
                      <Link href={`/courses/${course.slug}`}>Open</Link>
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2">
              <Button
                size="lg"
                className="w-full"
                onClick={() => {
                  router.push(dashboardHref);
                  router.refresh();
                }}
              >
                {dashboardHref === "/dashboard" ? "Go to my dashboard" : "Go to Live Classes"}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
