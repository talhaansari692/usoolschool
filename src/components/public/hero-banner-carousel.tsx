"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Search,
  Sparkles,
} from "lucide-react";
import {
  formatRupeesFromPaise,
  SEED_CATEGORIES,
  SEED_COURSES,
  type CatalogCategory,
  type CatalogCourse,
} from "@/lib/catalog/courses";
import { matchCoursesByInterest } from "@/lib/ai/course-matcher";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const QUICK_PATHS = [
  { id: "all", label: "All Skills" },
  { id: "home-repairs-maintenance", label: "Home Repairs" },
  { id: "food-cooking", label: "Cooking" },
  { id: "career-tech-skills", label: "Tech & AI" },
  { id: "business-startups", label: "Business" },
  { id: "academics-foundations", label: "Academics" },
  { id: "banking-finance", label: "Finance" },
] as const;

export function HeroBannerCarousel({
  courses = SEED_COURSES,
  categories = SEED_CATEGORIES,
}: {
  courses?: CatalogCourse[];
  categories?: CatalogCategory[];
}) {
  const [query, setQuery] = useState("");
  const [selectedPath, setSelectedPath] = useState<string>("all");
  const [hasSearched, setHasSearched] = useState(false);
  const heroRef = useRef<HTMLElement>(null);
  const photoWrapRef = useRef<HTMLDivElement>(null);
  const desktopVideoRef = useRef<HTMLVideoElement>(null);
  const mobileVideoRef = useRef<HTMLVideoElement>(null);

  function applyPlaybackRate(video: HTMLVideoElement | null) {
    if (!video) return;
    video.defaultPlaybackRate = 0.75;
    video.playbackRate = 0.75;
  }

  useEffect(() => {
    applyPlaybackRate(desktopVideoRef.current);
    applyPlaybackRate(mobileVideoRef.current);

    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      desktopVideoRef.current?.pause();
      mobileVideoRef.current?.pause();
      return;
    }

    let ctx: { revert: () => void } | null = null;
    let active = true;

    Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([gsapMod, stMod]) => {
        if (!active || !heroRef.current) return;
        const gsap = gsapMod.default || gsapMod.gsap;
        const ScrollTrigger = stMod.ScrollTrigger || stMod.default;
        gsap.registerPlugin(ScrollTrigger);

        ctx = gsap.context(() => {
          gsap.from("[data-hero-stagger]", {
            y: 18,
            opacity: 0,
            duration: 0.65,
            stagger: 0.08,
            ease: "power3.out",
            clearProps: "transform",
          });

          if (photoWrapRef.current) {
            gsap.to(photoWrapRef.current, {
              yPercent: 8,
              ease: "none",
              scrollTrigger: {
                trigger: heroRef.current,
                start: "top top",
                end: "bottom top",
                scrub: 1,
              },
            });
          }
        }, heroRef);
      }
    );

    return () => {
      active = false;
      ctx?.revert();
    };
  }, []);

  const suggestions = useMemo(() => {
    if (!hasSearched && !query.trim() && selectedPath === "all") {
      return [];
    }
    return matchCoursesByInterest(query, courses, {
      categorySlug: selectedPath,
      limit: 3,
    });
  }, [query, courses, selectedPath, hasSearched]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setHasSearched(true);
  }

  return (
    <section
      ref={heroRef}
      aria-label="Learn from the Doers on Usool School"
      className="relative overflow-hidden border-b border-[var(--border-subtle)] bg-gradient-to-br from-[#fafcf9] via-white to-[#eef7f1] dark:from-[#071510] dark:via-[#0b1915] dark:to-[#0d1f18]"
    >
      {/* Right-aligned looping video backdrop on large screens, cleanly feathered left */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 hidden w-full overflow-hidden lg:block lg:w-[72%]"
      >
        <div ref={photoWrapRef} className="relative h-full w-full">
          <video
            ref={desktopVideoRef}
            src="/videos/hero-doers-loop.mp4"
            poster="/images/hero-doers-cooking.jpg"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            onLoadedMetadata={(e) => applyPlaybackRate(e.currentTarget)}
            onPlay={(e) => applyPlaybackRate(e.currentTarget)}
            className="h-full w-full object-cover object-right"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#fafcf9] via-[#fafcf9]/75 via-22% to-transparent dark:from-[#071510] dark:via-[#071510]/85 dark:to-[#071510]/20" />
        </div>

        {/* Editorial floating phrase matching mockup */}
        <div className="pointer-events-none absolute top-10 right-6 hidden -rotate-3 flex-col items-center text-center select-none xl:top-12 xl:right-10 xl:flex">
          <p className="font-[family-name:var(--font-heading)] text-2xl leading-tight font-extrabold tracking-tight text-white italic [text-shadow:0_2px_14px_rgba(6,24,16,0.65)]">
            Learn
            <br />
            Practice
            <br />
            Grow
          </p>
          <svg
            viewBox="0 0 110 14"
            fill="none"
            className="mt-1 h-3 w-24 text-amber-400 drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)]"
          >
            <path
              d="M3 10.5C28 4 68 2.5 106 6.5"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <div className="max-w-xl space-y-5">
          <div data-hero-stagger="">
            <h1 className="font-[family-name:var(--font-heading)] text-4xl font-extrabold tracking-tight text-emerald-950 sm:text-5xl lg:text-[3.5rem] lg:leading-[1.06] dark:text-white">
              Learn from the{" "}
              <span className="text-orange-600 dark:text-amber-400">Doers.</span>
            </h1>
            <p className="mt-2.5 text-lg font-bold tracking-tight text-emerald-900 sm:text-2xl dark:text-emerald-200">
              Real People. Real Skills. Real Learning.
            </p>
          </div>

          <p
            data-hero-stagger=""
            className="max-w-[50ch] text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base"
          >
            Learn anything. From anyone who does it — be it cooking, fixing,
            building or beyond!
          </p>

          {/* Search Pill + Quick Paths */}
          <div data-hero-stagger="" className="max-w-lg space-y-2.5">
            <form
              onSubmit={handleSubmit}
              className="glass-bento flex items-center gap-2 rounded-full border border-emerald-900/15 bg-white/95 p-1.5 pl-4 shadow-md focus-within:border-emerald-700 focus-within:ring-2 focus-within:ring-emerald-700/15 dark:border-white/15 dark:bg-slate-900/90"
            >
              <Search
                className="h-4 w-4 shrink-0 text-[var(--ink-muted)]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setHasSearched(true);
                }}
                placeholder="Search for a skill... (e.g. fix a tap, make samosa)"
                aria-label="Type your learning interest"
                className="h-10 w-full bg-transparent text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
              />
              <Button
                type="submit"
                size="sm"
                className="h-10 shrink-0 rounded-full bg-emerald-800 px-5 text-white hover:bg-emerald-900"
              >
                Search
              </Button>
            </form>

            <div className="flex flex-wrap items-center gap-1">
              {QUICK_PATHS.map((path) => {
                const active = selectedPath === path.id;
                return (
                  <button
                    key={path.id}
                    type="button"
                    onClick={() => {
                      setSelectedPath(path.id);
                      setHasSearched(true);
                    }}
                    className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap transition-colors ${
                      active
                        ? "bg-emerald-800 text-white"
                        : "border border-[var(--border-subtle)] bg-white/85 text-[var(--ink-secondary)] hover:border-emerald-700/40 hover:text-emerald-900 dark:bg-slate-900/70 dark:hover:text-emerald-200"
                    }`}
                  >
                    {path.label}
                  </button>
                );
              })}
            </div>

            {/* Instant Search Results */}
            {suggestions.length > 0 && (
              <div
                aria-live="polite"
                className="glass-bento space-y-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 p-4 shadow-lg"
              >
                <div className="flex items-center justify-between text-xs font-semibold text-[var(--ink-muted)]">
                  <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    Matching practical skills
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setSelectedPath("all");
                      setHasSearched(false);
                    }}
                    className="cursor-pointer hover:text-[var(--ink-primary)] hover:underline"
                  >
                    Clear
                  </button>
                </div>

                <div className="grid gap-2.5 sm:grid-cols-3">
                  {suggestions.map(({ course, reason }) => (
                    <Link
                      key={course.slug}
                      href={`/courses/${course.slug}`}
                      className="group flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 transition-all hover:-translate-y-0.5 hover:border-emerald-700/50 hover:shadow-xs"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-1">
                          <Badge className="max-w-[70%] truncate text-[10px]">
                            {course.categoryNameEn}
                          </Badge>
                          <Badge
                            variant={course.isFree ? "success" : "outline"}
                            className="text-[10px]"
                          >
                            {formatRupeesFromPaise(course.pricePaise)}
                          </Badge>
                        </div>
                        <p className="line-clamp-2 text-xs font-bold text-[var(--ink-primary)] group-hover:text-emerald-700">
                          {course.titleEn}
                        </p>
                        <p className="text-[10px] text-[var(--ink-muted)]">{reason}</p>
                      </div>

                      <div className="mt-2 flex items-center justify-between text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                        <span className="inline-flex items-center gap-1 text-[var(--ink-muted)]">
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          {course.totalDurationMin}m
                        </span>
                        <span className="inline-flex items-center gap-1">
                          Open
                          <ArrowRight className="h-3 w-3" aria-hidden="true" />
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Trust markers + Primary CTAs */}
          <div
            data-hero-stagger=""
            className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-[var(--ink-primary)]"
          >
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              Free &amp; Paid Courses
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              Live Workshops
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              Helpful Community
            </span>
          </div>

          {/* Mobile hero video card (< lg) */}
          <div className="relative h-56 overflow-hidden rounded-2xl border border-[var(--border-subtle)] lg:hidden">
            <video
              ref={mobileVideoRef}
              src="/videos/hero-doers-loop.mp4"
              poster="/images/hero-doers-cooking.jpg"
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              onLoadedMetadata={(e) => applyPlaybackRate(e.currentTarget)}
              onPlay={(e) => applyPlaybackRate(e.currentTarget)}
              aria-label={`Practitioners demonstrating ${categories.length}+ real-world skills`}
              className="h-full w-full object-cover object-right"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 text-white">
              <p className="font-[family-name:var(--font-heading)] text-sm font-bold">
                Learn · Practice · Grow
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
