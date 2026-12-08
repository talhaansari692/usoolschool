"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Car,
  CheckCircle2,
  Clock,
  Code,
  DollarSign,
  GraduationCap,
  Hammer,
  HeartPulse,
  Landmark,
  Layers,
  MessageSquare,
  Palette,
  Play,
  PlayCircle,
  Plus,
  Sparkles,
  Sprout,
  Users,
  Utensils,
  Video,
  Wrench,
} from "lucide-react";
import {
  formatRupeesFromPaise,
  getCourseThumbnailSrc,
  type CatalogCategory,
  type CatalogCourse,
} from "@/lib/catalog/courses";
import type { CategoryIcon } from "@/lib/db/models/category";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const CATEGORY_ICON_MAP: Record<CategoryIcon, typeof BookOpen> = {
  Briefcase,
  BookOpen,
  GraduationCap,
  DollarSign,
  Code,
  Layers,
  Video,
  Sparkles,
  Wrench,
  Utensils,
  Palette,
  Sprout,
  Car,
  HeartPulse,
  Hammer,
  Landmark,
  MessageSquare,
};

const BENTO_CATEGORY_THEMES = [
  "bg-gradient-to-b from-amber-50/95 to-amber-100/75 border-amber-200/80 text-amber-950 dark:from-amber-950/50 dark:to-amber-900/30 dark:border-amber-800/60 dark:text-amber-100",
  "bg-gradient-to-b from-emerald-50/95 to-emerald-100/75 border-emerald-200/80 text-emerald-950 dark:from-emerald-950/50 dark:to-emerald-900/30 dark:border-emerald-800/60 dark:text-emerald-100",
  "bg-gradient-to-b from-sky-50/95 to-sky-100/75 border-sky-200/80 text-sky-950 dark:from-sky-950/50 dark:to-sky-900/30 dark:border-sky-800/60 dark:text-sky-100",
  "bg-gradient-to-b from-rose-50/95 to-rose-100/75 border-rose-200/80 text-rose-950 dark:from-rose-950/50 dark:to-rose-900/30 dark:border-rose-800/60 dark:text-rose-100",
  "bg-gradient-to-b from-indigo-50/95 to-indigo-100/75 border-indigo-200/80 text-indigo-950 dark:from-indigo-950/50 dark:to-indigo-900/30 dark:border-indigo-800/60 dark:text-indigo-100",
] as const;

const PILLAR_CARDS = [
  {
    icon: PlayCircle,
    title: "Watch & Learn",
    description: "Easy-to-follow video lessons from real professionals.",
    href: "/courses",
    cardClass:
      "bg-gradient-to-br from-emerald-50/95 to-teal-50/80 border-emerald-200/80 text-emerald-950 dark:from-emerald-950/50 dark:to-teal-950/40 dark:border-emerald-800/60 dark:text-emerald-100",
    iconClass: "bg-emerald-600 text-white",
    isOrange: false,
  },
  {
    icon: CheckCircle2,
    title: "Practice & Apply",
    description: "Try it yourself with simple step-by-step guides.",
    href: "/courses",
    cardClass:
      "bg-gradient-to-br from-sky-50/95 to-blue-50/80 border-sky-200/80 text-sky-950 dark:from-sky-950/50 dark:to-blue-950/40 dark:border-sky-800/60 dark:text-sky-100",
    iconClass: "bg-sky-600 text-white",
    isOrange: false,
  },
  {
    icon: Users,
    title: "Join the Community",
    description: "Ask questions, share knowledge and help others.",
    href: "/community",
    cardClass:
      "bg-gradient-to-br from-violet-50/95 to-purple-50/80 border-violet-200/80 text-violet-950 dark:from-violet-950/50 dark:to-purple-950/40 dark:border-violet-800/60 dark:text-violet-100",
    iconClass: "bg-violet-600 text-white",
    isOrange: false,
  },
  {
    icon: Award,
    title: "Become a Trainer",
    description: "Share your skills, inspire others and earn.",
    href: "/become-instructor",
    cardClass:
      "bg-gradient-to-br from-amber-500 to-orange-500 border-amber-400 text-white",
    iconClass: "bg-white/25 text-white",
    isOrange: true,
  },
] as const;

const DOERS_PORTRAIT_STRIP = [
  {
    src: "/images/doer-builder.jpg",
    alt: "Certified electrician working on residential wiring",
    label: "Electricians & Trades",
  },
  {
    src: "/images/doer-chef.jpg",
    alt: "Professional chef smiling in kitchen uniform",
    label: "Chefs & Cooks",
  },
  {
    src: "/images/doer-mechanic.jpg",
    alt: "Auto mechanic inspecting a vehicle engine",
    label: "Auto Mechanics",
  },
  {
    src: "/images/doer-tech.jpg",
    alt: "Digital educator working on a laptop",
    label: "Tech & Freelancers",
  },
  {
    src: "/images/doer-mentor.jpg",
    alt: "Senior banking and business mentor",
    label: "Finance & Mentors",
  },
] as const;

const PRACTICE_STEPS = [
  {
    step: "01",
    title: "Discover a skill.",
    detail: "Pick from repairs, cooking, trades, tech, or banking.",
  },
  {
    step: "02",
    title: "Watch someone demonstrate it.",
    detail: "See real tools and real hands doing the actual job.",
  },
  {
    step: "03",
    title: "Try it yourself.",
    detail: "Follow concise steps at your own pace.",
  },
  {
    step: "04",
    title: "Ask questions & get feedback.",
    detail: "Discuss directly with practitioners in Community.",
  },
  {
    step: "05",
    title: "Apply in real life.",
    detail: "Build confidence and earn verified certificates.",
  },
] as const;

export function LandingScrollShowcase({
  categories,
  courses,
}: {
  categories: CatalogCategory[];
  courses: CatalogCourse[];
}) {
  const [showAllCategories, setShowAllCategories] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const pinSectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let ctx: { revert: () => void } | null = null;
    let active = true;

    Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([gsapMod, stMod]) => {
        if (!active || !rootRef.current) return;
        const gsap = gsapMod.default || gsapMod.gsap;
        const ScrollTrigger = stMod.ScrollTrigger || stMod.default;
        gsap.registerPlugin(ScrollTrigger);

        ctx = gsap.context(() => {
          gsap.set("[data-bento-reveal]", { opacity: 0, y: 26 });
          ScrollTrigger.batch("[data-bento-reveal]", {
            interval: 0.1,
            batchMax: 6,
            start: "top 88%",
            once: true,
            onEnter: (batch) =>
              gsap.to(batch, {
                opacity: 1,
                y: 0,
                duration: 0.65,
                stagger: 0.08,
                ease: "power3.out",
                overwrite: true,
              }),
          });

          const mm = gsap.matchMedia();
          mm.add("(min-width: 1024px)", () => {
            if (!pinSectionRef.current) return;
            const stepEls =
              pinSectionRef.current.querySelectorAll("[data-practice-step]");
            if (stepEls.length === 0) return;

            gsap.fromTo(
              stepEls,
              { y: 24, opacity: 0.45, scale: 0.97 },
              {
                y: 0,
                opacity: 1,
                scale: 1,
                stagger: 0.25,
                ease: "power2.out",
                scrollTrigger: {
                  trigger: pinSectionRef.current,
                  start: "top 75%",
                  end: "bottom 55%",
                  scrub: 0.8,
                },
              }
            );
          });

          ScrollTrigger.refresh();
        }, rootRef);
      }
    );

    return () => {
      active = false;
      ctx?.revert();
    };
  }, []);

  const visibleCategories = showAllCategories
    ? categories
    : categories.slice(0, 5);
  const featuredLessons = courses.slice(0, 5);

  return (
    <div ref={rootRef} className="space-y-10 py-10">
      {/* 1. Explore Skills Categories (Glassmorphism Pastel Bento Grid) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 text-center">
          <h2 className="font-[family-name:var(--font-heading)] text-2xl font-extrabold tracking-tight text-emerald-950 sm:text-3xl dark:text-white">
            Explore Skills Categories
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
          {visibleCategories.map((cat, idx) => {
            const Icon = CATEGORY_ICON_MAP[cat.iconName] ?? BookOpen;
            const theme =
              BENTO_CATEGORY_THEMES[idx % BENTO_CATEGORY_THEMES.length];
            return (
              <Link
                key={cat.slug}
                href={`/courses?category=${encodeURIComponent(cat.slug)}`}
                data-bento-reveal=""
                className={`glass-bento flex flex-col items-center justify-center rounded-2xl border p-5 text-center ${theme}`}
              >
                <span className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/85 shadow-xs dark:bg-slate-900/80">
                  <Icon className="h-6 w-6 text-emerald-700 dark:text-emerald-300" aria-hidden="true" />
                </span>
                <span className="font-[family-name:var(--font-heading)] text-xs font-bold leading-snug sm:text-sm">
                  {cat.nameEn}
                </span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setShowAllCategories((prev) => !prev)}
            data-bento-reveal=""
            className="glass-bento flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-white/85 p-5 text-center text-[var(--ink-primary)] dark:bg-slate-900/75"
          >
            <span className="mb-2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-emerald-800 dark:bg-slate-800 dark:text-emerald-300">
              <Plus className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-sm font-bold">
              {showAllCategories ? "Show Top 5" : "More"}
            </span>
            <span className="text-xs text-[var(--ink-muted)]">
              {showAllCategories
                ? "Collapse list"
                : `${categories.length}+ Categories`}
            </span>
          </button>
        </div>
      </section>

      {/* 2. Popular Practical Lessons (5-column high-res video cards) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 className="font-[family-name:var(--font-heading)] text-xl font-extrabold tracking-tight text-emerald-950 sm:text-2xl dark:text-white">
            Popular Practical Lessons
          </h2>
          <Link
            href="/courses"
            className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-800 hover:underline dark:text-emerald-300"
          >
            View All
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {featuredLessons.map((course) => {
            const thumb = getCourseThumbnailSrc(course.slug, course.categorySlug);
            return (
              <Link
                key={course.slug}
                href={`/courses/${course.slug}`}
                data-bento-reveal=""
                className="glass-bento group flex flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-white/95 dark:bg-slate-900/85"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-200">
                  <Image
                    src={thumb}
                    alt={course.thumbnailAlt || course.titleEn}
                    fill
                    sizes="(min-width: 1024px) 20vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
                  <span
                    aria-hidden="true"
                    className="absolute top-1/2 left-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/50 bg-slate-950/65 text-white backdrop-blur-xs transition-transform duration-300 group-hover:scale-110"
                  >
                    <Play className="ml-0.5 h-5 w-5 fill-white" />
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-3.5">
                  <h3 className="line-clamp-2 font-[family-name:var(--font-heading)] text-sm font-bold text-[var(--ink-primary)] group-hover:text-emerald-800 dark:group-hover:text-emerald-300">
                    {course.titleEn}
                  </h3>
                  <div className="mt-2.5 flex items-center justify-between text-xs text-[var(--ink-muted)]">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {course.totalDurationMin} min
                    </span>
                    <Badge
                      variant={course.isFree ? "success" : "outline"}
                      className="text-[10px]"
                    >
                      {formatRupeesFromPaise(course.pricePaise)}
                    </Badge>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. Four-Pillar Glassmorphism Bento Strip */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PILLAR_CARDS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <Link
                key={pillar.title}
                href={pillar.href}
                data-bento-reveal=""
                className={`glass-bento flex items-center justify-between gap-3 rounded-2xl border p-4 ${pillar.cardClass}`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${pillar.iconClass}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-[family-name:var(--font-heading)] text-sm font-bold">
                      {pillar.title}
                    </h3>
                    <p className="mt-0.5 text-xs leading-snug opacity-85">
                      {pillar.description}
                    </p>
                  </div>
                </div>
                {pillar.isOrange && (
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-orange-600 shadow-xs">
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </section>

      {/* 4. Scroll-Linked 5-Step Practice Flow */}
      <section
        ref={pinSectionRef}
        className="border-y border-[var(--border-subtle)] bg-[var(--bg-surface)] py-10"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <Badge className="bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                How Usool Works
              </Badge>
              <h2 className="mt-2 font-[family-name:var(--font-heading)] text-xl font-bold text-[var(--ink-primary)] sm:text-2xl">
                Learning is better when you practice
              </h2>
            </div>
            <p className="text-xs font-medium text-[var(--ink-muted)]">
              Discover → Watch → Practice → Master → Share
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
            {PRACTICE_STEPS.map((item) => (
              <div
                key={item.step}
                data-practice-step=""
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4"
              >
                <span className="font-[family-name:var(--font-heading)] text-xl font-extrabold text-emerald-700 dark:text-emerald-400">
                  {item.step}
                </span>
                <h3 className="mt-1.5 text-sm font-bold text-[var(--ink-primary)]">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Dark Emerald Impact Strip + Real Doers Photo Mosaic + Ready CTA */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl border border-emerald-900/20 shadow-xl">
          {/* Dark Emerald Stats Bar */}
          <div className="grid grid-cols-2 gap-6 bg-emerald-950 px-6 py-6 text-white lg:grid-cols-5 lg:items-center lg:px-8">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/20 text-amber-400">
                <Users className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-[family-name:var(--font-heading)] text-xl font-extrabold">
                  {categories.length}+ Skills
                </p>
                <p className="text-xs text-emerald-200/80">Everyday categories</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/20 text-orange-400">
                <PlayCircle className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-[family-name:var(--font-heading)] text-xl font-extrabold">
                  {courses.length}+ Lessons
                </p>
                <p className="text-xs text-emerald-200/80">Practical video demos</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-[family-name:var(--font-heading)] text-xl font-extrabold">
                  Community
                </p>
                <p className="text-xs text-emerald-200/80">Ask, share &amp; grow</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300">
                <Award className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-[family-name:var(--font-heading)] text-xl font-extrabold">
                  Verified
                </p>
                <p className="text-xs text-emerald-200/80">Admin-checked trainers</p>
              </div>
            </div>
            <div className="col-span-2 lg:col-span-1 lg:text-right">
              <p className="font-[family-name:var(--font-heading)] text-sm font-bold italic text-amber-300 sm:text-base">
                A Global Community of Lifelong Learners
              </p>
            </div>
          </div>

          {/* Practitioner Photo Strip + CTA */}
          <div className="grid grid-cols-1 bg-white lg:grid-cols-12 dark:bg-slate-900">
            <div className="grid grid-cols-5 gap-0.5 bg-emerald-950/10 lg:col-span-7">
              {DOERS_PORTRAIT_STRIP.map((person) => (
                <div
                  key={person.src}
                  className="group relative aspect-[3/4] overflow-hidden bg-slate-200 sm:aspect-[4/5]"
                >
                  <Image
                    src={person.src}
                    alt={person.alt}
                    fill
                    sizes="(min-width: 1024px) 12vw, 20vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-2 text-center">
                    <p className="text-[10px] font-semibold text-white sm:text-xs">
                      {person.label}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-col items-center justify-center bg-gradient-to-br from-white to-emerald-50/70 p-6 text-center lg:col-span-5 lg:p-8 dark:from-slate-900 dark:to-emerald-950/30">
              <h3 className="font-[family-name:var(--font-heading)] text-xl font-extrabold text-emerald-950 dark:text-white">
                Ready to Start Your Learning Journey?
              </h3>
              <p className="mt-2 max-w-sm text-xs leading-relaxed text-[var(--ink-secondary)] sm:text-sm">
                Join Usool School today and discover a world of practical skills
                taught by real practitioners.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <Button
                  size="lg"
                  className="rounded-full bg-emerald-700 px-6 text-white hover:bg-emerald-800"
                  asChild
                >
                  <Link href="/courses">
                    Get Started Free
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" className="rounded-full" asChild>
                  <Link href="/become-instructor">Become a Trainer</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
