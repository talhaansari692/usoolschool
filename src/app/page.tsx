import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Calculator,
  Calendar,
  Clock,
  Sparkles,
  Video,
} from "lucide-react";
import {
  SEED_FAQS,
  formatRupeesFromPaise,
} from "@/lib/catalog/courses";
import {
  getPublishedCourses,
  getUpcomingLiveClasses,
} from "@/lib/catalog/repository";
import { PoweredByF2 } from "@/components/brand/powered-by-f2";
import { RevealBlock } from "@/components/motion/motion-primitives";
import { CourseCard } from "@/components/public/course-card";
import { EmiLiteracyCalculator } from "@/components/public/emi-literacy-calculator";
import { FaqAccordion } from "@/components/public/faq-accordion";
import { HeroBannerCarousel } from "@/components/public/hero-banner-carousel";
import { InteractiveStoryGallery } from "@/components/public/interactive-story-gallery";
import { NewsletterForm } from "@/components/public/newsletter-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const WHAT_WE_PROVIDE = [
  {
    icon: BookOpen,
    title: "6 Structured Courses",
    highlight: "Free + ₹499–₹999",
  },
  {
    icon: Calculator,
    title: "Loan & EMI Tools",
    highlight: "Reducing vs. Flat APR",
  },
  {
    icon: Video,
    title: "Live Q&A Clinics",
    highlight: "With CA & Credit Experts",
  },
  {
    icon: Award,
    title: "Verified Certificates",
    highlight: "QR-verified PDF",
  },
] as const;

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Sign in via Email OTP",
    description: "No password. Pick your money goals in 60 seconds.",
  },
  {
    step: "02",
    title: "Learn in 10-min lessons",
    description: "Short videos, rupee sheets, and practical quizzes.",
  },
  {
    step: "03",
    title: "Join live Q&A & certify",
    description: "Clear doubts live and earn a verified certificate.",
  },
] as const;

export default async function HomePage() {
  const [courses, liveClasses] = await Promise.all([
    getPublishedCourses(),
    getUpcomingLiveClasses(),
  ]);

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: SEED_FAQS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <div className="min-w-0 overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {/* 1. Hero Banner Carousel */}
      <HeroBannerCarousel />

      {/* 2. What We Provide — Scannable Highlights */}
      <section className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-6 sm:px-6 lg:grid-cols-4 lg:gap-6 lg:px-8">
          {WHAT_WE_PROVIDE.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex min-w-0 items-start gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5"
              >
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-surface)] text-[var(--primary)]">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="font-[family-name:var(--font-heading)] text-xs font-bold text-[var(--ink-primary)] sm:text-sm">
                    {item.title}
                  </p>
                  <p className="text-[11px] font-medium text-[var(--primary)] sm:text-xs">
                    {item.highlight}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Popular Courses (All 6 courses, compact & responsive) */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
        <RevealBlock className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="min-w-0">
            <Badge>Popular Courses</Badge>
            <h2 className="mt-2.5 font-[family-name:var(--font-heading)] text-2xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-3xl">
              Practical courses for everyday India
            </h2>
          </div>
          <Button variant="outline" className="w-full sm:w-auto" asChild>
            <Link href="/courses">
              Search &amp; filter all 6
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </RevealBlock>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {courses.map((course, idx) => (
            <RevealBlock key={course.slug} delay={idx * 0.04}>
              <CourseCard course={course} />
            </RevealBlock>
          ))}
        </div>
      </section>

      {/* 4. Interactive Loan, EMI & Interest Literacy Explorer */}
      <section
        id="emi-literacy"
        className="border-y border-[var(--border-subtle)] bg-[var(--bg-surface)] py-12 sm:py-14"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock className="mb-6 max-w-2xl space-y-2">
            <Badge>Loan &amp; Interest Literacy</Badge>
            <h2 className="font-[family-name:var(--font-heading)] text-2xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-3xl">
              See your true loan cost in rupees
            </h2>
          </RevealBlock>

          <EmiLiteracyCalculator />
        </div>
      </section>

      {/* 5. Interactive Everyday India Stories */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
        <RevealBlock className="mb-6 max-w-2xl space-y-2">
          <Badge>Everyday India</Badge>
          <h2 className="font-[family-name:var(--font-heading)] text-2xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-3xl">
            Real scenarios behind every lesson
          </h2>
        </RevealBlock>

        <InteractiveStoryGallery />
      </section>

      {/* 6. How It Works (Compact 3 steps) */}
      <section className="border-y border-[var(--border-subtle)] bg-[var(--bg-surface)] py-12 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock>
            <Badge>How It Works</Badge>
            <h2 className="mt-2.5 font-[family-name:var(--font-heading)] text-2xl font-bold text-[var(--ink-primary)] sm:text-3xl">
              Start learning in 3 simple steps
            </h2>
          </RevealBlock>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
            {HOW_IT_WORKS.map((item, idx) => (
              <RevealBlock key={item.step} delay={idx * 0.06}>
                <Card className="h-full min-w-0">
                  <CardHeader className="p-5">
                    <span className="font-[family-name:var(--font-heading)] text-xl font-extrabold text-[var(--primary)]">
                      {item.step}
                    </span>
                    <CardTitle className="mt-1.5 text-base">
                      {item.title}
                    </CardTitle>
                    <p className="mt-1 text-sm text-[var(--ink-muted)]">
                      {item.description}
                    </p>
                  </CardHeader>
                </Card>
              </RevealBlock>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Upcoming Live Clinics */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
        <RevealBlock className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <Badge>Live Sessions</Badge>
            <h2 className="mt-2.5 font-[family-name:var(--font-heading)] text-2xl font-bold text-[var(--ink-primary)] sm:text-3xl">
              Upcoming live Q&amp;A clinics
            </h2>
          </div>
          <Link
            href="/live-classes"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--primary)] hover:underline"
          >
            Full calendar
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </RevealBlock>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
          {liveClasses.map((session, idx) => (
            <RevealBlock key={session.slug} delay={idx * 0.05}>
              <Card className="flex h-full min-w-0 flex-col justify-between">
                <CardHeader className="space-y-2 p-5">
                  <div className="flex items-center justify-between gap-2">
                    <Badge>{session.topicTag}</Badge>
                    <Badge variant={session.isFree ? "success" : "outline"}>
                      {formatRupeesFromPaise(session.pricePaise)}
                    </Badge>
                  </div>
                  <CardTitle className="text-base">{session.titleEn}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-1.5 p-5 pt-0 text-xs text-[var(--ink-muted)]">
                  <p className="flex items-center gap-2 text-[var(--ink-secondary)]">
                    <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {new Date(session.startsAtIso).toLocaleDateString(
                        "en-IN",
                        {
                          weekday: "short",
                          day: "numeric",
                          month: "short",
                        }
                      )}
                    </span>
                    <Clock className="ml-1 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{session.durationMin}m</span>
                  </p>
                  <p className="truncate">Host: {session.hostName}</p>
                </CardContent>
              </Card>
            </RevealBlock>
          ))}
        </div>
      </section>

      {/* 8. Powered by F2 Fintech & Weekly Notes */}
      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <RevealBlock className="grid gap-6 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 lg:grid-cols-12 lg:items-center">
          <div className="min-w-0 space-y-3 lg:col-span-7">
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-[var(--primary)]">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>An Educational Initiative</span>
            </div>
            <h2 className="font-[family-name:var(--font-heading)] text-2xl font-bold text-[var(--ink-primary)]">
              Built for clear money habits
            </h2>
            <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
              Created so every borrower, student, and MSME owner understands loan
              terms, CIBIL, and cash flow before taking financial decisions.
            </p>
            <PoweredByF2 />
          </div>

          <div className="min-w-0 space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5 lg:col-span-5">
            <p className="text-sm font-semibold text-[var(--ink-primary)]">
              Weekly Rupee Notes
            </p>
            <p className="text-xs text-[var(--ink-muted)]">
              One short money lesson every week. Unsubscribe anytime.
            </p>
            <NewsletterForm />
          </div>
        </RevealBlock>
      </section>

      {/* 9. FAQ */}
      <section className="mx-auto max-w-4xl px-4 pb-16 sm:px-6 lg:px-8">
        <RevealBlock className="mb-6 text-center">
          <Badge>FAQ</Badge>
          <h2 className="mt-2.5 font-[family-name:var(--font-heading)] text-2xl font-bold text-[var(--ink-primary)]">
            Common questions
          </h2>
        </RevealBlock>
        <FaqAccordion items={SEED_FAQS} />
      </section>
    </div>
  );
}
