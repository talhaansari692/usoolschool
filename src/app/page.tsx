import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Calendar,
  Clock,
  DollarSign,
  GraduationCap,
  Layers,
  Users,
  Video,
} from "lucide-react";
import { SEED_FAQS, formatRupeesFromPaise } from "@/lib/catalog/courses";
import {
  getPublishedCourses,
  getUpcomingLiveClasses,
} from "@/lib/catalog/repository";
import { PoweredByF2 } from "@/components/brand/powered-by-f2";
import { RevealBlock } from "@/components/motion/motion-primitives";
import { CourseCard } from "@/components/public/course-card";
import { FaqAccordion } from "@/components/public/faq-accordion";
import { HeroBannerCarousel } from "@/components/public/hero-banner-carousel";
import { NewsletterForm } from "@/components/public/newsletter-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const PLATFORM_HIGHLIGHTS = [
  {
    icon: Layers,
    title: "Multi-category courses",
    sub: "Skills, business, academics & finance",
  },
  {
    icon: Video,
    title: "Weekly live sessions",
    sub: "Ask doubts directly to experts",
  },
  {
    icon: Award,
    title: "Verified certificates",
    sub: "QR-verified PDF on completion",
  },
  {
    icon: Users,
    title: "Made for India",
    sub: "Plain language, real examples",
  },
] as const;

const LEARNING_CATEGORIES = [
  {
    icon: Briefcase,
    title: "Career & Tech Skills",
    description: "Communication, productivity, and practical workplace tools.",
    href: "/courses",
  },
  {
    icon: BookOpen,
    title: "Business & Startups",
    description: "Operations, GST, cash flow, and small business growth.",
    href: "/courses",
  },
  {
    icon: GraduationCap,
    title: "Academics & Foundations",
    description: "Clear concept mastery with structured lessons and quizzes.",
    href: "/courses",
  },
  {
    icon: DollarSign,
    title: "Personal Finance",
    description: "Budgeting, CIBIL scores, loans, and everyday money habits.",
    href: "/courses",
  },
] as const;

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Sign in with Email OTP",
    description: "No password needed. Start learning in under a minute.",
  },
  {
    step: "02",
    title: "Pick any category",
    description: "Choose short video courses across skills, business, academics, or finance.",
  },
  {
    step: "03",
    title: "Join live Q&A & certify",
    description: "Clear your doubts live and earn a QR-verified certificate.",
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
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };

  return (
    <div className="min-w-0 overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {/* 1. Hero Carousel */}
      <HeroBannerCarousel />

      {/* 2. Quick Highlights */}
      <section className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 px-4 py-6 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:gap-6 lg:px-8">
          {PLATFORM_HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex min-w-0 items-start gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4"
              >
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-surface)] text-[var(--primary)]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[var(--ink-primary)]">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[var(--ink-muted)]">
                    {item.sub}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Learning Categories */}
      <section className="mx-auto max-w-7xl px-4 pt-12 pb-6 sm:px-6 lg:px-8">
        <RevealBlock className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="min-w-0">
            <Badge>Categories</Badge>
            <h2 className="mt-2 font-[family-name:var(--font-heading)] text-2xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-3xl">
              Explore what you can learn
            </h2>
            <p className="mt-1 text-sm text-[var(--ink-secondary)]">
              One platform for skills, business, academics, and everyday money knowledge.
            </p>
          </div>
        </RevealBlock>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {LEARNING_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.title}
                href={cat.href}
                className="group flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 transition-all hover:-translate-y-0.5 hover:border-[var(--primary)]/40 hover:shadow-md"
              >
                <div>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-surface)] text-[var(--primary)]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-[family-name:var(--font-heading)] text-base font-bold text-[var(--ink-primary)] group-hover:text-[var(--primary)]">
                    {cat.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    {cat.description}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--primary)]">
                  View courses
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 4. Featured Courses */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <RevealBlock className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="min-w-0">
            <Badge>Featured Courses</Badge>
            <h2 className="mt-2 font-[family-name:var(--font-heading)] text-2xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-3xl">
              Popular courses to start today
            </h2>
            <p className="mt-1 text-sm text-[var(--ink-secondary)]">
              Short, clear video lessons you can finish at your own pace.
            </p>
          </div>
          <Button variant="outline" className="w-full shrink-0 sm:w-auto" asChild>
            <Link href="/courses">
              Browse all courses
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </RevealBlock>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {courses.slice(0, 6).map((course, idx) => (
            <RevealBlock key={course.slug} delay={idx * 0.04}>
              <CourseCard course={course} />
            </RevealBlock>
          ))}
        </div>
      </section>

      {/* 5. How It Works */}
      <section className="border-y border-[var(--border-subtle)] bg-[var(--bg-surface)] py-12 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock className="text-center">
            <Badge>How It Works</Badge>
            <h2 className="mt-2 font-[family-name:var(--font-heading)] text-2xl font-bold text-[var(--ink-primary)] sm:text-3xl">
              Start learning in 3 simple steps
            </h2>
          </RevealBlock>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {HOW_IT_WORKS.map((item, idx) => (
              <RevealBlock key={item.step} delay={idx * 0.07}>
                <div className="relative h-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-6">
                  <span className="font-[family-name:var(--font-heading)] text-3xl font-extrabold text-[var(--primary)]">
                    {item.step}
                  </span>
                  <h3 className="mt-2 text-base font-bold text-[var(--ink-primary)]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    {item.description}
                  </p>
                </div>
              </RevealBlock>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Upcoming Live Sessions */}
      {liveClasses.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
          <RevealBlock className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <Badge>Live Sessions</Badge>
              <h2 className="mt-2 font-[family-name:var(--font-heading)] text-2xl font-bold text-[var(--ink-primary)] sm:text-3xl">
                Learn live with experts
              </h2>
            </div>
            <Link
              href="/live-classes"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--primary)] hover:underline"
            >
              See full schedule
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </RevealBlock>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
            {liveClasses.slice(0, 3).map((session, idx) => (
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
                        {new Date(session.startsAtIso).toLocaleDateString("en-IN", {
                          weekday: "short",
                          day: "numeric",
                          month: "short",
                        })}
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
      )}

      {/* 7. CTA + Newsletter */}
      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <RevealBlock className="grid gap-6 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 lg:grid-cols-12 lg:items-center">
          <div className="min-w-0 space-y-3 lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--primary)]">
              An Educational Initiative by F2 Fintech
            </p>
            <h2 className="font-[family-name:var(--font-heading)] text-2xl font-bold text-[var(--ink-primary)]">
              Education that is actually easy to understand.
            </h2>
            <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
              Usool School brings structured learning — across career skills,
              business, academics, and personal finance — in clear language with
              real examples.
            </p>
            <PoweredByF2 />
          </div>
          <div className="min-w-0 space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5 lg:col-span-5">
            <p className="text-sm font-semibold text-[var(--ink-primary)]">
              Weekly Learning Digest
            </p>
            <p className="text-xs text-[var(--ink-muted)]">
              One practical lesson every week. Unsubscribe anytime.
            </p>
            <NewsletterForm />
          </div>
        </RevealBlock>
      </section>

      {/* 8. FAQ */}
      <section className="mx-auto max-w-4xl px-4 pb-16 sm:px-6 lg:px-8">
        <RevealBlock className="mb-6 text-center">
          <Badge>FAQ</Badge>
          <h2 className="mt-2 font-[family-name:var(--font-heading)] text-2xl font-bold text-[var(--ink-primary)]">
            Common questions
          </h2>
        </RevealBlock>
        <FaqAccordion items={SEED_FAQS} />
      </section>
    </div>
  );
}
