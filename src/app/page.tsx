import Link from "next/link";
import { ArrowRight, Calendar, Clock, MapPin, MessageCircle, Star } from "lucide-react";
import { SEED_FAQS, formatRupeesFromPaise, toPublicCourse } from "@/lib/catalog/courses";
import {
  getActiveCategories,
  getActiveInstructors,
  getPublishedCourses,
  getUpcomingLiveClasses,
} from "@/lib/catalog/repository";
import { getCommunityPosts } from "@/lib/community/posts";
import { PoweredByF2 } from "@/components/brand/powered-by-f2";
import { RevealBlock } from "@/components/motion/motion-primitives";
import { FaqAccordion } from "@/components/public/faq-accordion";
import { HeroBannerCarousel } from "@/components/public/hero-banner-carousel";
import { InstructorAvatar } from "@/components/public/instructor-avatar";
import { LandingScrollShowcase } from "@/components/public/landing-scroll-showcase";
import { NewsletterForm } from "@/components/public/newsletter-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [categories, courses, liveClasses, instructors, communityPosts] =
    await Promise.all([
      getActiveCategories(),
      getPublishedCourses(),
      getUpcomingLiveClasses(),
      getActiveInstructors(),
      getCommunityPosts(),
    ]);

  const publicCourses = courses.map(toPublicCourse);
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

      {/* 1. Split Photographic Hero */}
      <HeroBannerCarousel courses={publicCourses} categories={categories} />

      {/* 2. CEO Mockup Sections with Glassmorphism Bento & GSAP ScrollTrigger */}
      <LandingScrollShowcase categories={categories} courses={publicCourses} />

      {/* 3. Meet Our Real-World Practitioners (Database-backed) */}
      {instructors.length > 0 && (
        <section className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <RevealBlock className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <Badge className="bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                  Meet the Doers
                </Badge>
                <h2 className="mt-2 font-[family-name:var(--font-heading)] text-2xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-3xl">
                  You don&apos;t need to be a professor to teach
                </h2>
                <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                  Chefs, plumbers, electricians, bankers, mechanics, and digital specialists sharing real skills.
                </p>
              </div>
              <Link
                href="/instructors"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800 hover:underline dark:text-emerald-300"
              >
                Meet all {instructors.length} trainers
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </RevealBlock>

            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {instructors.slice(0, 6).map((instructor, idx) => (
                <RevealBlock key={instructor.slug} delay={idx * 0.04} className="h-full">
                  <Card className="glass-bento group flex h-full flex-col overflow-hidden bg-[var(--bg-canvas)]">
                    {/* Full-bleed portrait box */}
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--bg-surface-muted)]">
                      <InstructorAvatar
                        variant="cover"
                        name={instructor.name}
                        photoUrl={instructor.photoUrl}
                        className="transition-transform duration-500 group-hover:scale-105"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent"
                      />
                      <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-xs font-bold text-emerald-950 shadow-xs backdrop-blur-sm dark:bg-slate-950/85 dark:text-white">
                        <Star
                          className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                          aria-hidden="true"
                        />
                        {instructor.rating.toFixed(1)}
                      </span>
                      <div className="absolute right-3 bottom-3 left-3">
                        <Badge className="max-w-full truncate border-white/20 bg-emerald-900/85 text-white backdrop-blur-sm">
                          {instructor.specialty}
                        </Badge>
                      </div>
                    </div>

                    {/* Trainer Information below image */}
                    <CardHeader className="space-y-1 p-5 pb-2">
                      <CardTitle className="truncate text-lg text-[var(--ink-primary)]">
                        {instructor.name}
                      </CardTitle>
                      <p className="truncate text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                        {instructor.role}
                      </p>
                    </CardHeader>

                    <CardContent className="flex flex-1 flex-col justify-between space-y-4 p-5 pt-1 text-xs">
                      <p className="line-clamp-3 leading-relaxed text-[var(--ink-secondary)]">
                        {instructor.bio}
                      </p>
                      <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-[var(--ink-muted)]">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-[var(--primary)]" aria-hidden="true" />
                          {instructor.city}
                        </span>
                        <span className="font-semibold text-emerald-800 dark:text-emerald-300">
                          {instructor.coursesCount}{" "}
                          {instructor.coursesCount === 1 ? "course" : "courses"}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </RevealBlock>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. Join the Usool Community + Live Workshops */}
      <section className="mx-auto max-w-7xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-subtle)] pb-6 sm:flex-row sm:items-end">
            <div className="max-w-2xl space-y-2">
              <Badge className="bg-violet-50 text-violet-800 dark:bg-violet-950/60 dark:text-violet-300">
                Knowledge Belongs to Everyone
              </Badge>
              <h2 className="font-[family-name:var(--font-heading)] text-2xl font-bold text-[var(--ink-primary)] sm:text-3xl">
                Join the Usool Community
              </h2>
              <p className="text-sm text-[var(--ink-secondary)]">
                Ask questions, share experiences, and make practical knowledge accessible to all.
              </p>
            </div>
            <Button className="rounded-full bg-emerald-700 text-white hover:bg-emerald-800" asChild>
              <Link href="/community">
                Join the Usool Community
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {communityPosts.slice(0, 3).map((post) => (
              <Link
                key={post.id}
                href="/community"
                className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 transition-colors hover:border-emerald-700/50"
              >
                <div className="space-y-2">
                  <Badge variant="outline" className="text-[10px]">
                    {post.categoryNameEn}
                  </Badge>
                  <p className="line-clamp-2 text-sm font-bold text-[var(--ink-primary)]">
                    {post.title}
                  </p>
                  <p className="line-clamp-2 text-xs text-[var(--ink-secondary)]">
                    {post.body}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between text-[11px] text-[var(--ink-muted)]">
                  <span>{post.authorName}</span>
                  <span className="inline-flex items-center gap-1">
                    <MessageCircle className="h-3 w-3" aria-hidden="true" />
                    {post.replies.length} replies
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {liveClasses.length > 0 && (
          <div>
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <Badge>Live Workshops</Badge>
                <h2 className="mt-2 font-[family-name:var(--font-heading)] text-2xl font-bold text-[var(--ink-primary)] sm:text-3xl">
                  Learn live with practitioners
                </h2>
              </div>
              <Link
                href="/live-classes"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800 hover:underline dark:text-emerald-300"
              >
                See full schedule
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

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
          </div>
        )}
      </section>

      {/* 5. Newsletter + Powered by F2 Fintech */}
      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <RevealBlock className="grid gap-6 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 lg:grid-cols-12 lg:items-center">
          <div className="min-w-0 space-y-3 lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
              An Educational Initiative by F2 Fintech
            </p>
            <h2 className="font-[family-name:var(--font-heading)] text-2xl font-bold text-[var(--ink-primary)]">
              Real People. Real Skills. Real Learning.
            </h2>
            <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
              Usool School makes practical knowledge accessible to everyone —
              across home repairs, cooking, skilled trades, business, and
              everyday finance.
            </p>
            <PoweredByF2 />
          </div>
          <div className="min-w-0 space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5 lg:col-span-5">
            <p className="text-sm font-semibold text-[var(--ink-primary)]">
              Weekly Practical Skill Digest
            </p>
            <p className="text-xs text-[var(--ink-muted)]">
              One hands-on lesson every week. Unsubscribe anytime.
            </p>
            <NewsletterForm />
          </div>
        </RevealBlock>
      </section>

      {/* 6. FAQ */}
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
