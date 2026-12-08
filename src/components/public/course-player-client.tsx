"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Award,
  BookOpen,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  FileText,
  HelpCircle,
  Lock,
  PlayCircle,
  ShieldAlert,
  X,
} from "lucide-react";
import { BRAND } from "@/lib/brand";
import {
  formatRupeesFromPaise,
  type CatalogCourse,
} from "@/lib/catalog/courses";
import type { ILessonItem } from "@/lib/db/models/course";
import { parseVideoUrl } from "@/lib/media/video";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function lessonIcon(type: string) {
  switch (type) {
    case "VIDEO":
      return PlayCircle;
    case "PDF":
      return FileText;
    case "QUIZ":
      return HelpCircle;
    default:
      return BookOpen;
  }
}

export function CoursePlayerClient({
  course,
  isLoggedIn,
  initialEnrolled,
  initialCompletedSlugs,
  initialCertificateId,
}: {
  course: CatalogCourse;
  isLoggedIn: boolean;
  initialEnrolled: boolean;
  initialCompletedSlugs: string[];
  initialCertificateId: string | null;
}) {
  const allLessons = course.modules.flatMap((m) => m.lessons);
  const firstUnlockedLesson =
    allLessons.find((l) => initialEnrolled || l.isFreePreview) ?? null;

  const [enrolled, setEnrolled] = useState(initialEnrolled);
  const [completedSlugs, setCompletedSlugs] = useState<string[]>(
    initialCompletedSlugs
  );
  const [certificateId, setCertificateId] = useState<string | null>(
    initialCertificateId
  );
  const [activeLesson, setActiveLesson] = useState<ILessonItem | null>(
    firstUnlockedLesson
  );
  const [busy, setBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [checkoutOrder, setCheckoutOrder] = useState<{
    orderId: string;
    amountPaise: number;
    courseTitle: string;
  } | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<"UPI" | "Card" | "NetBanking">("UPI");

  const progressPercent =
    allLessons.length > 0
      ? Math.round((completedSlugs.length / allLessons.length) * 100)
      : 0;

  async function verifyCompletedPayment(payload: {
    orderId: string;
    paymentId?: string;
    signature?: string;
    paymentMethod?: string;
  }) {
    const verifyRes = await fetch("/api/payments/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const verifyData = await verifyRes.json();
    if (!verifyRes.ok) {
      setStatusMessage(verifyData.error || "Payment verification failed.");
      return;
    }
    setCheckoutOrder(null);
    setEnrolled(true);
    if (!activeLesson && allLessons[0]) {
      setActiveLesson(allLessons[0]);
    }
    setStatusMessage("Payment successful! All lessons are now unlocked.");
  }

  async function openRazorpayCheckout(orderData: {
    keyId: string;
    orderId: string;
    amountPaise: number;
    currency: string;
    courseTitle: string;
    prefill?: { name?: string; email?: string };
  }) {
    const loadScript = () =>
      new Promise<boolean>((resolve) => {
        if ((window as unknown as { Razorpay?: unknown }).Razorpay) {
          resolve(true);
          return;
        }
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
      });

    const loaded = await loadScript();
    if (!loaded) {
      setStatusMessage("Could not load Razorpay checkout. Please try again.");
      return;
    }

    const RazorpayCtor = (
      window as unknown as {
        Razorpay: new (opts: Record<string, unknown>) => { open: () => void };
      }
    ).Razorpay;

    const rzp = new RazorpayCtor({
      key: orderData.keyId,
      amount: orderData.amountPaise,
      currency: orderData.currency,
      name: "Usool School",
      description: orderData.courseTitle,
      order_id: orderData.orderId,
      prefill: orderData.prefill,
      theme: { color: "#065f46" },
      handler: (response: {
        razorpay_order_id: string;
        razorpay_payment_id: string;
        razorpay_signature: string;
      }) => {
        void verifyCompletedPayment({
          orderId: response.razorpay_order_id,
          paymentId: response.razorpay_payment_id,
          signature: response.razorpay_signature,
        });
      },
    });
    rzp.open();
  }

  async function handleEnroll() {
    setBusy(true);
    setStatusMessage(null);
    try {
      if (!course.isFree && course.pricePaise > 0) {
        const orderRes = await fetch("/api/payments/create-order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ courseSlug: course.slug }),
        });
        const orderData = await orderRes.json();
        if (!orderRes.ok) {
          setStatusMessage(orderData.error || "Could not start payment.");
          return;
        }
        if (orderData.mode === "razorpay") {
          await openRazorpayCheckout(orderData);
          return;
        }
        setCheckoutOrder({
          orderId: orderData.orderId,
          amountPaise: orderData.amountPaise,
          courseTitle: orderData.courseTitle,
        });
        return;
      }

      const res = await fetch("/api/enrollments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseSlug: course.slug }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMessage(data.error || "Could not enroll right now.");
        return;
      }
      setEnrolled(true);
      if (!activeLesson && allLessons[0]) {
        setActiveLesson(allLessons[0]);
      }
      setStatusMessage("Enrolled! All lessons are now unlocked.");
    } catch {
      setStatusMessage("Network error while enrolling.");
    } finally {
      setBusy(false);
    }
  }

  async function toggleLessonComplete(lessonSlug: string) {
    if (!enrolled) return;
    const isAlreadyDone = completedSlugs.includes(lessonSlug);
    setBusy(true);
    setStatusMessage(null);
    try {
      const res = await fetch(
        `/api/enrollments/${encodeURIComponent(course.slug)}/progress`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            lessonSlug,
            completed: !isAlreadyDone,
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setStatusMessage(data.error || "Could not update lesson progress.");
        return;
      }
      setCompletedSlugs(data.completedLessonSlugs ?? []);
      if (data.certificateId) {
        setCertificateId(data.certificateId);
      }
    } catch {
      setStatusMessage("Network error while updating progress.");
    } finally {
      setBusy(false);
    }
  }

  const parsedVideo = activeLesson ? parseVideoUrl(activeLesson.videoUrl) : null;

  return (
    <div className="mt-6 grid gap-8 lg:grid-cols-12">
      {/* Main Left Column */}
      <div className="space-y-8 lg:col-span-8">
        {/* Active Lesson Player */}
        {activeLesson && (
          <Card className="overflow-hidden border-[var(--primary)]/30">
            <CardHeader className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]/60 py-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge>{activeLesson.type}</Badge>
                    {activeLesson.isFreePreview && !enrolled && (
                      <Badge variant="success">Free Preview</Badge>
                    )}
                    <span className="text-xs text-[var(--ink-muted)]">
                      {activeLesson.durationMin} mins
                    </span>
                  </div>
                  <CardTitle className="mt-1.5 text-lg">
                    {activeLesson.titleEn}
                  </CardTitle>
                </div>

                {enrolled && (
                  <Button
                    type="button"
                    size="sm"
                    variant={
                      completedSlugs.includes(activeLesson.slug)
                        ? "secondary"
                        : "default"
                    }
                    disabled={busy}
                    onClick={() => toggleLessonComplete(activeLesson.slug)}
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    {completedSlugs.includes(activeLesson.slug)
                      ? "Completed"
                      : "Mark Complete"}
                  </Button>
                )}
              </div>
            </CardHeader>

            <CardContent className="space-y-4 p-5">
              {activeLesson.type === "VIDEO" && parsedVideo ? (
                parsedVideo.kind === "direct" ? (
                  <video
                    key={parsedVideo.src}
                    controls
                    preload="metadata"
                    onEnded={() => {
                      if (
                        enrolled &&
                        activeLesson &&
                        !completedSlugs.includes(activeLesson.slug) &&
                        !busy
                      ) {
                        void toggleLessonComplete(activeLesson.slug);
                      }
                    }}
                    className="aspect-video w-full rounded-xl bg-black"
                    src={parsedVideo.src}
                  />
                ) : parsedVideo.kind === "youtube" ||
                  parsedVideo.kind === "vimeo" ? (
                  <iframe
                    key={parsedVideo.embedUrl}
                    src={parsedVideo.embedUrl}
                    title={activeLesson.titleEn}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="aspect-video w-full rounded-xl border-0 bg-black"
                  />
                ) : (
                  <div className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
                    <span className="text-sm text-[var(--ink-secondary)]">
                      External video lesson link ready
                    </span>
                    <Button size="sm" asChild>
                      <a
                        href={parsedVideo.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Open video
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </Button>
                  </div>
                )
              ) : (
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  <p className="font-semibold text-[var(--ink-primary)]">
                    Lesson Overview
                  </p>
                  <p className="mt-1">{activeLesson.summaryEn}</p>
                  {activeLesson.articleBody && (
                    <p className="mt-3 whitespace-pre-line border-t border-[var(--border-subtle)] pt-3">
                      {activeLesson.articleBody}
                    </p>
                  )}
                </div>
              )}

              <p className="text-xs leading-relaxed text-[var(--ink-muted)]">
                {activeLesson.summaryEn}
              </p>
            </CardContent>
          </Card>
        )}

        {/* Outcomes */}
        {course.outcomes.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>What you will learn</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="grid gap-3 sm:grid-cols-2">
                {course.outcomes.map((outcome) => (
                  <li
                    key={outcome}
                    className="flex items-start gap-2.5 text-sm text-[var(--ink-secondary)]"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--success)]"
                      aria-hidden="true"
                    />
                    <span>{outcome}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        {/* Interactive Curriculum */}
        <div className="space-y-4">
          <h2 className="font-[family-name:var(--font-heading)] text-xl font-bold text-[var(--ink-primary)]">
            Course curriculum
          </h2>
          {course.modules.map((mod) => (
            <Card key={mod.order}>
              <CardHeader className="border-b border-[var(--border-subtle)] py-4">
                <CardTitle className="text-base">{mod.titleEn}</CardTitle>
              </CardHeader>
              <CardContent className="divide-y divide-[var(--border-subtle)] p-0">
                {mod.lessons.map((lesson) => {
                  const Icon = lessonIcon(lesson.type);
                  const unlocked = enrolled || lesson.isFreePreview;
                  const isActive = activeLesson?.slug === lesson.slug;
                  const isDone = completedSlugs.includes(lesson.slug);

                  return (
                    <button
                      key={lesson.slug}
                      type="button"
                      disabled={!unlocked}
                      onClick={() => unlocked && setActiveLesson(lesson)}
                      className={`flex w-full items-start justify-between gap-4 px-6 py-4 text-left transition-colors ${
                        unlocked
                          ? "cursor-pointer hover:bg-[var(--bg-surface-muted)]/60"
                          : "cursor-not-allowed opacity-75"
                      } ${isActive ? "bg-[var(--accent-surface)]/50" : ""}`}
                    >
                      <div className="flex items-start gap-3">
                        <Icon
                          className={`mt-0.5 h-4 w-4 shrink-0 ${
                            isDone
                              ? "text-[var(--success)]"
                              : "text-[var(--primary)]"
                          }`}
                          aria-hidden="true"
                        />
                        <div>
                          <p className="text-sm font-medium text-[var(--ink-primary)]">
                            {lesson.titleEn}
                          </p>
                          <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                            {lesson.summaryEn}
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2 text-xs text-[var(--ink-muted)]">
                        <span>{lesson.durationMin}m</span>
                        {isDone ? (
                          <Badge variant="success">Done</Badge>
                        ) : lesson.isFreePreview ? (
                          <Badge variant="success">Preview</Badge>
                        ) : unlocked ? (
                          <Badge variant="outline">Play</Badge>
                        ) : (
                          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Right Sticky Sidebar */}
      <aside className="space-y-6 lg:col-span-4">
        <Card className="sticky top-24">
          <CardHeader className="space-y-2">
            <div className="flex items-baseline justify-between">
              <span className="font-[family-name:var(--font-heading)] text-3xl font-bold text-[var(--ink-primary)]">
                {formatRupeesFromPaise(course.pricePaise)}
              </span>
              {!course.isFree && (
                <span className="text-xs text-[var(--ink-muted)]">
                  Certificate included
                </span>
              )}
            </div>
            <p className="text-xs text-[var(--ink-muted)]">
              Self-paced lessons, video walkthroughs, and completion certificate.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            {statusMessage && (
              <p className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 text-xs font-medium text-[var(--ink-primary)]">
                {statusMessage}
              </p>
            )}

            {!isLoggedIn ? (
              <Button size="lg" className="w-full" asChild>
                <Link href="/login">
                  {course.isFree
                    ? "Sign in with Email OTP to start free"
                    : "Sign in to enroll"}
                </Link>
              </Button>
            ) : !enrolled ? (
              <Button
                type="button"
                size="lg"
                className="w-full"
                disabled={busy}
                onClick={handleEnroll}
              >
                {busy
                  ? "Processing..."
                  : course.isFree
                    ? "Enroll Free Now"
                    : `Pay ${formatRupeesFromPaise(course.pricePaise)} & Enroll`}
              </Button>
            ) : (
              <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-[var(--ink-primary)]">Course Progress</span>
                  <span className="text-[var(--primary)]">{progressPercent}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-surface-muted)]">
                  <div
                    className="h-full rounded-full bg-[var(--primary)] transition-all"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <p className="text-[11px] text-[var(--ink-muted)]">
                  {completedSlugs.length} of {allLessons.length} lessons completed
                </p>

                {certificateId && (
                  <Button size="sm" variant="secondary" className="w-full" asChild>
                    <Link href={`/verify/${encodeURIComponent(certificateId)}`}>
                      <Award className="h-4 w-4" aria-hidden="true" />
                      View Verified Certificate
                    </Link>
                  </Button>
                )}
              </div>
            )}

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 text-xs">
              <p className="font-semibold text-[var(--ink-primary)]">
                Instructor: {course.instructorName}
              </p>
              <p className="text-[var(--ink-muted)]">{course.instructorRole}</p>
              <p className="mt-2 leading-relaxed text-[var(--ink-secondary)]">
                {course.instructorBio}
              </p>
            </div>

            <div className="flex items-start gap-2 rounded-xl border border-[var(--warning-border)] bg-[var(--warning-bg)] p-3 text-xs text-[var(--warning)]">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{BRAND.disclaimer}</span>
            </div>
          </CardContent>
        </Card>
      </aside>

      {/* Interactive Checkout Modal (when Razorpay keys are in test/local mode) */}
      {checkoutOrder && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkout-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <Badge>Secure Course Checkout</Badge>
                <h3
                  id="checkout-modal-title"
                  className="mt-2 font-[family-name:var(--font-heading)] text-lg font-bold text-[var(--ink-primary)]"
                >
                  {checkoutOrder.courseTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCheckoutOrder(null)}
                aria-label="Close checkout"
                className="rounded-lg p-1 text-[var(--ink-muted)] hover:bg-[var(--bg-surface-muted)]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 text-sm">
              <div className="flex justify-between text-[var(--ink-secondary)]">
                <span>Course fee (incl. 18% GST)</span>
                <span className="font-semibold text-[var(--ink-primary)]">
                  {formatRupeesFromPaise(checkoutOrder.amountPaise)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[var(--border-subtle)] pt-2 font-bold text-[var(--ink-primary)]">
                <span>Total Payable</span>
                <span>{formatRupeesFromPaise(checkoutOrder.amountPaise)}</span>
              </div>
            </div>

            <div className="mt-4 space-y-2">
              <p className="text-xs font-semibold text-[var(--ink-primary)]">
                Select payment method
              </p>
              <div className="grid grid-cols-3 gap-2">
                {(["UPI", "Card", "NetBanking"] as const).map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setPaymentMethod(method)}
                    className={`cursor-pointer rounded-lg border py-2 text-xs font-semibold transition-colors ${
                      paymentMethod === method
                        ? "border-[var(--primary)] bg-[var(--accent-surface)] text-[var(--primary)]"
                        : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)]"
                    }`}
                  >
                    {method}
                  </button>
                ))}
              </div>
            </div>

            <p className="mt-3 text-[11px] text-[var(--ink-muted)]">
              Test Checkout Mode active (add <code>RAZORPAY_KEY_ID</code> &amp;{" "}
              <code>RAZORPAY_KEY_SECRET</code> in <code>.env</code> for live Razorpay gateway).
            </p>

            <Button
              type="button"
              size="lg"
              className="mt-4 w-full"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  await verifyCompletedPayment({
                    orderId: checkoutOrder.orderId,
                    paymentMethod,
                  });
                } finally {
                  setBusy(false);
                }
              }}
            >
              <CreditCard className="h-4 w-4" aria-hidden="true" />
              {busy
                ? "Verifying payment..."
                : `Pay ${formatRupeesFromPaise(checkoutOrder.amountPaise)} (${paymentMethod})`}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
