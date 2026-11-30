"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { InteractiveHeroPreview } from "@/components/public/interactive-hero-preview";
import { Button } from "@/components/ui/button";

export interface HeroSlide {
  id: string;
  category: string;
  headlineStart: string;
  headlineAccent: string;
  headlineEnd: string;
  description: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  image: string;
  imageAlt: string;
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: "all-learning",
    category: "Multi-Category Learning",
    headlineStart: "Learn practical skills for ",
    headlineAccent: "career, business & life",
    headlineEnd: ".",
    description:
      "Clear, structured courses across Skills, Business, Academics, and Finance — built so anyone can understand on the first try.",
    primaryCta: { label: "Start free with Email OTP", href: "/login" },
    secondaryCta: { label: "Browse all courses", href: "/courses" },
    image: "/images/indian-classroom.jpg",
    imageAlt: "Students in an Indian classroom learning together",
  },
  {
    id: "skills",
    category: "Career & Tech Skills",
    headlineStart: "Build ",
    headlineAccent: "real-world skills",
    headlineEnd: " that move you ahead.",
    description:
      "Master communication, digital productivity, and workplace skills through short video lessons and live Q&A.",
    primaryCta: { label: "Explore courses", href: "/courses" },
    secondaryCta: { label: "Join live classes", href: "/live-classes" },
    image: "/images/student-workshop.jpg",
    imageAlt: "Learners collaborating in an interactive workshop session",
  },
  {
    id: "business",
    category: "Business & Entrepreneurship",
    headlineStart: "Grow your ",
    headlineAccent: "business & ideas",
    headlineEnd: " step by step.",
    description:
      "Learn operations, GST, cash flow, and practical management without confusing jargon.",
    primaryCta: { label: "Start learning", href: "/courses" },
    secondaryCta: { label: "Meet instructors", href: "/instructors" },
    image: "/images/msme-shopkeeper.jpg",
    imageAlt: "Indian business owner managing daily retail operations",
  },
  {
    id: "finance",
    category: "Personal Finance",
    headlineStart: "Understand ",
    headlineAccent: "money, loans & credit",
    headlineEnd: " with clarity.",
    description:
      "Practical everyday basics on budgeting, EMIs, CIBIL scores, and taxes — explained simply.",
    primaryCta: { label: "Explore courses", href: "/courses" },
    secondaryCta: { label: "Try free lessons", href: "/courses" },
    image: "/images/hero-rbi-mumbai.jpg",
    imageAlt: "Reserve Bank of India building in Mumbai",
  },
];

const AUTO_ADVANCE_MS = 6500;

export function HeroBannerCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  const active = HERO_SLIDES[activeIndex] ?? HERO_SLIDES[0]!;

  function goPrev() {
    setActiveIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  }

  function goNext() {
    setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  }

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured learning categories"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
      className="relative overflow-hidden border-b border-[var(--border-subtle)] bg-[#0a144f] text-white"
    >
      <div className="pointer-events-none absolute inset-0">
        {HERO_SLIDES.map((slide, idx) => (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-700 ease-out ${
              idx === activeIndex ? "opacity-100" : "opacity-0"
            }`}
          >
            <Image
              src={slide.image}
              alt={slide.imageAlt}
              fill
              priority={idx === 0}
              sizes="100vw"
              className="object-cover object-center"
            />
          </div>
        ))}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#061039]/95 via-[#0f1c6b]/88 to-[#1d2ebd]/65"
        />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-10">
          <div className="min-w-0 space-y-5 lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-semibold text-[#efdc8f] backdrop-blur-sm">
              <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{active.category}</span>
            </span>

            <h1 className="font-[family-name:var(--font-heading)] text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl sm:leading-[1.12]">
              {active.headlineStart}
              <span className="text-[#efdc8f]">{active.headlineAccent}</span>
              {active.headlineEnd}
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">
              {active.description}
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Button
                size="lg"
                className="w-full bg-white font-semibold text-[#0f1c6b] hover:bg-slate-100 sm:w-auto"
                asChild
              >
                <Link href={active.primaryCta.href}>
                  {active.primaryCta.label}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="w-full border-white/30 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20 sm:w-auto"
                asChild
              >
                <Link href={active.secondaryCta.href}>
                  {active.secondaryCta.label}
                </Link>
              </Button>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-5">
            <InteractiveHeroPreview />
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-5">
          <div
            role="tablist"
            aria-label="Choose slide"
            className="flex flex-wrap items-center gap-2"
          >
            {HERO_SLIDES.map((slide, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-label={`Slide ${idx + 1}: ${slide.category}`}
                  onClick={() => setActiveIndex(idx)}
                  className={`flex cursor-pointer items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
                    isSelected
                      ? "bg-white text-[#0f1c6b] shadow"
                      : "bg-white/12 text-slate-200 hover:bg-white/22"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isSelected ? "bg-[#1d2ebd]" : "bg-[#efdc8f]"
                    }`}
                  />
                  <span className="hidden sm:inline">{slide.category}</span>
                  <span className="sm:hidden">{idx + 1}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous slide"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition hover:bg-white/25"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next slide"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition hover:bg-white/25"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
