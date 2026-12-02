"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Clock,
  RotateCcw,
  Sparkles,
  Star,
  Users,
  Video,
  Volume2,
  VolumeX,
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
  { id: "all", label: "All Paths" },
  { id: "career-tech-skills", label: "Skills & AI" },
  { id: "business-startups", label: "Business" },
  { id: "academics-foundations", label: "Academics" },
  { id: "budgeting-saving", label: "Finance" },
] as const;

const HERO_VIDEO_SRC = "/Woman_and_man_conversing_7bb5cf48_1080p.mp4";

const FLOATING_3D_OBJECTS = [
  {
    src: "/images/hero-3d-book.png",
    alt: "",
    positionClass: "top-5 left-[1%]",
    sizeClass: "h-14 w-14 2xl:h-[72px] 2xl:w-[72px]",
    rotateDeg: -8,
    floatY: -10,
    duration: 3.4,
    delay: 0,
  },
  {
    src: "/images/hero-3d-play.png",
    alt: "",
    positionClass: "top-5 left-[23%]",
    sizeClass: "h-14 w-14 2xl:h-[72px] 2xl:w-[72px]",
    rotateDeg: 6,
    floatY: -8,
    duration: 3.2,
    delay: 0.2,
  },
  {
    src: "/images/hero-3d-bulb.png",
    alt: "",
    positionClass: "top-5 right-[24.5%] 2xl:right-[26%]",
    sizeClass: "h-14 w-14 2xl:h-[72px] 2xl:w-[72px]",
    rotateDeg: -6,
    floatY: -9,
    duration: 3.6,
    delay: 0.5,
  },
  {
    src: "/images/hero-3d-cap.png",
    alt: "",
    positionClass: "top-5 right-[1%]",
    sizeClass: "h-14 w-14 2xl:h-[72px] 2xl:w-[72px]",
    rotateDeg: 9,
    floatY: -10,
    duration: 3.8,
    delay: 0.35,
  },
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
  const [isMuted, setIsMuted] = useState(true);
  const [hasEnded, setHasEnded] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const tryPlayVideo = useCallback(async (withVoice: boolean, restart = false) => {
    const video = videoRef.current;
    if (!video) return false;
    if (restart) {
      video.currentTime = 0;
      setHasEnded(false);
    }
    video.muted = !withVoice;
    try {
      const maybePromise = video.play?.();
      if (maybePromise && typeof maybePromise.then === "function") {
        await maybePromise;
      }
      setIsMuted(!withVoice);
      return true;
    } catch {
      return false;
    }
  }, []);

  useEffect(() => {
    let active = true;
    let cleanupUnlock: (() => void) | null = null;

    async function startHeroVideo() {
      const video = videoRef.current;
      if (!video) return;

      // Try unmuted autoplay first; browsers allow this when navigating within the site.
      const unmutedOk = await tryPlayVideo(true);
      if (!active || unmutedOk) return;

      // Fall back to muted autoplay if browser blocks audio before first gesture,
      // then unlock voice cleanly on the user's first interaction while playing.
      await tryPlayVideo(false);

      const unlockVoice = () => {
        if (!active || !videoRef.current) return;
        if (!videoRef.current.ended) {
          videoRef.current.muted = false;
          setIsMuted(false);
        }
        cleanupUnlock?.();
      };

      window.addEventListener("pointerdown", unlockVoice, { once: true, passive: true });
      window.addEventListener("keydown", unlockVoice, { once: true, passive: true });
      cleanupUnlock = () => {
        window.removeEventListener("pointerdown", unlockVoice);
        window.removeEventListener("keydown", unlockVoice);
      };
    }

    void startHeroVideo();

    return () => {
      active = false;
      cleanupUnlock?.();
    };
  }, [tryPlayVideo]);

  function handleVoiceAction() {
    const video = videoRef.current;
    if (!video) return;

    if (hasEnded || video.ended) {
      void tryPlayVideo(true, true);
      return;
    }

    const nextWithVoice = isMuted;
    video.muted = !nextWithVoice;
    setIsMuted(!nextWithVoice);
    if (video.paused) {
      void tryPlayVideo(nextWithVoice);
    }
  }

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let ctx: { revert: () => void } | null = null;
    let active = true;

    import("gsap").then((gsapMod) => {
      if (!active || !sectionRef.current) return;
      const gsap = gsapMod.default || gsapMod.gsap;
      ctx = gsap.context(() => {
        const items = sectionRef.current?.querySelectorAll("[data-hero-float]");
        items?.forEach((el, idx) => {
          const cfg = FLOATING_3D_OBJECTS[idx];
          if (!cfg) return;
          gsap.fromTo(
            el,
            { opacity: 0, scale: 0.9, y: 12, rotation: cfg.rotateDeg },
            {
              opacity: 1,
              scale: 1,
              y: 0,
              duration: 0.7,
              delay: cfg.delay * 0.5,
              ease: "power2.out",
            }
          );
          gsap.to(el, {
            y: cfg.floatY,
            rotation: cfg.rotateDeg * -0.6,
            duration: cfg.duration,
            delay: cfg.delay,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          });
        });
      }, sectionRef);
    });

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
      ref={sectionRef}
      aria-label="Learn anything on Usool School"
      className="relative overflow-hidden border-b border-[var(--border-subtle)] bg-gradient-to-b from-slate-50/95 via-white to-[var(--bg-canvas)] dark:from-[#0b1224] dark:via-[#0f172a] dark:to-[var(--bg-canvas)] md:min-h-[540px] lg:min-h-[580px]"
    >
      {/* Conversational 3D welcome background video (plays once & ends looking at user) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden overflow-hidden select-none md:block"
      >
        <video
          ref={videoRef}
          src={HERO_VIDEO_SRC}
          autoPlay
          playsInline
          preload="auto"
          muted={isMuted}
          onEnded={() => setHasEnded(true)}
          className="h-full w-full object-cover object-[center_58%] opacity-100"
        />
        {/* Dark-mode center scrim only so light text stays readable without washing out light mode */}
        <div className="absolute inset-0 hidden dark:block dark:bg-[radial-gradient(ellipse_38%_82%_at_50%_48%,rgba(11,18,36,0.94)_0%,rgba(11,18,36,0.76)_56%,transparent_88%)]" />
      </div>

      {/* Subtle architectural background grid (mobile only where video is hidden) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(15,28,107,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,28,107,0.035)_1px,transparent_1px)] bg-[size:48px_48px] md:hidden dark:bg-[linear-gradient(to_right,rgba(148,163,184,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.05)_1px,transparent_1px)]"
      />

      {/* Soft ambient radial glow behind center (mobile only where video is hidden) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-[420px] w-[640px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(29,46,189,0.07),transparent_68%)] md:hidden dark:bg-[radial-gradient(circle,rgba(76,91,245,0.16),transparent_68%)]"
      />

      {/* Floating 3D Clay / Isometric Education Objects (placed strictly outside avatar faces on xl+ screens) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 hidden select-none xl:block"
      >
        {FLOATING_3D_OBJECTS.map((obj, idx) => (
          <div
            key={obj.src}
            data-hero-float={idx}
            className={`absolute ${obj.positionClass} ${obj.sizeClass}`}
          >
            <Image
              src={obj.src}
              alt={obj.alt}
              fill
              sizes="(min-width: 1536px) 72px, 56px"
              className="object-contain drop-shadow-[0_14px_24px_rgba(15,28,107,0.16)]"
              priority={idx < 2}
            />
          </div>
        ))}
      </div>

      <div className="relative z-20 mx-auto max-w-5xl px-4 pt-10 pb-14 sm:px-6 sm:pt-14 sm:pb-20 lg:px-8">
        {/* Micro stats bar */}
        <div className="mx-auto flex w-fit max-w-2xl flex-wrap items-center justify-center gap-x-6 gap-y-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 px-5 py-2 text-xs font-medium text-[var(--ink-secondary)] shadow-xs backdrop-blur-xs">
          <span className="inline-flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5 text-[var(--primary)]" aria-hidden="true" />
            {categories.length}+ categories
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Video className="h-3.5 w-3.5 text-[var(--primary)]" aria-hidden="true" />
            {courses.length}+ structured courses
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-[var(--primary)]" aria-hidden="true" />
            Expert instructors
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
            4.8 rating
          </span>
        </div>

        {/* Centered clean hero copy */}
        <div className="mx-auto mt-8 max-w-3xl text-center">
          <h1 className="font-[family-name:var(--font-heading)] text-4xl font-extrabold tracking-tight text-[var(--ink-primary)] sm:text-6xl sm:leading-[1.08]">
            Learn faster.{" "}
            <span className="block text-[var(--primary)] sm:inline">
              Grow further.
            </span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[var(--ink-secondary)] sm:text-lg">
            Short, clear video courses and live expert guidance across{" "}
            <strong className="font-semibold text-[var(--ink-primary)]">
              Skills, AI, Business, Academics, and Finance
            </strong>{" "}
            — built for learners across India.
          </p>
        </div>

        {/* AI Interest Finder Bar */}
        <div className="mx-auto mt-8 max-w-2xl">
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)]/95 p-2 shadow-lg backdrop-blur-sm transition-shadow focus-within:border-[var(--primary)] focus-within:ring-2 focus-within:ring-[var(--primary)]/15"
          >
            <div className="flex items-center gap-2 px-2">
              <Sparkles
                className="h-5 w-5 shrink-0 text-[var(--primary)]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setHasSearched(true);
                }}
                placeholder="What would you like to learn? (e.g. Excel, AI, Study Skills, Credit...)"
                aria-label="Type your learning interest"
                className="h-11 w-full bg-transparent text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none sm:text-base"
              />
              <Button
                type="submit"
                size="sm"
                className="shrink-0 rounded-xl px-4"
              >
                Explore
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-1.5 border-t border-[var(--border-subtle)] px-2 pt-2">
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
                    className={`cursor-pointer rounded-lg px-3 py-1 text-xs font-medium transition-colors ${active
                      ? "bg-[var(--primary)] text-white"
                      : "bg-[var(--bg-surface-muted)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                      }`}
                  >
                    {path.label}
                  </button>
                );
              })}
            </div>
          </form>

          {/* Suggested Courses Output */}
          {suggestions.length > 0 && (
            <div
              aria-live="polite"
              className="mt-4 space-y-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-md"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-[var(--ink-muted)]">
                <span className="inline-flex items-center gap-1.5 text-[var(--primary)]">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Recommended for your interest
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

              <div className="grid gap-3 sm:grid-cols-3">
                {suggestions.map(({ course, reason }) => (
                  <Link
                    key={course.slug}
                    href={`/courses/${course.slug}`}
                    className="group flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 transition-all hover:-translate-y-0.5 hover:border-[var(--primary)]/50 hover:shadow-xs"
                  >
                    <div className="space-y-1.5">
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
                      <p className="line-clamp-2 text-sm font-bold text-[var(--ink-primary)] group-hover:text-[var(--primary)]">
                        {course.titleEn}
                      </p>
                      <p className="text-[11px] text-[var(--ink-muted)]">{reason}</p>
                    </div>

                    <div className="mt-3 flex items-center justify-between text-[11px] font-semibold text-[var(--primary)]">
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

        {/* Clean secondary actions */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button size="lg" asChild>
            <Link href="/courses">
              Browse all courses
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/instructors">Meet our instructors</Link>
          </Button>
          <div className="hidden items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs text-[var(--ink-secondary)] shadow-xs md:inline-flex">
            <Award className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
            <span>QR-verified certificates included</span>
          </div>
          <button
            type="button"
            onClick={handleVoiceAction}
            className="hidden cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--ink-primary)] shadow-xs transition-colors hover:border-[var(--primary)]/50 hover:text-[var(--primary)] md:inline-flex"
            aria-label={
              hasEnded
                ? "Replay welcome video with voice"
                : isMuted
                  ? "Unmute welcome voice"
                  : "Mute welcome voice"
            }
          >
            {hasEnded ? (
              <>
                <RotateCcw className="h-3.5 w-3.5 text-[var(--primary)]" aria-hidden="true" />
                <span>Replay intro</span>
              </>
            ) : isMuted ? (
              <>
                <VolumeX className="h-3.5 w-3.5 text-[var(--primary)]" aria-hidden="true" />
                <span>Play voice</span>
              </>
            ) : (
              <>
                <Volume2 className="h-3.5 w-3.5 text-[var(--primary)]" aria-hidden="true" />
                <span>Voice on</span>
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
