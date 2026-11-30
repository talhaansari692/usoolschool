"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { BRAND } from "@/lib/brand";
import { InteractiveHeroPreview } from "@/components/public/interactive-hero-preview";
import { Button } from "@/components/ui/button";

export interface HeroSlide {
  id: string;
  badge: string;
  headlineStart: string;
  headlineAccent: string;
  headlineEnd: string;
  description: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  image: string;
  imageAlt: string;
  locationLabel: string;
  keyTakeaway: string;
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: "credit-rbi",
    badge: "Loan, EMI & Interest Literacy",
    headlineStart: "Understand ",
    headlineAccent: "EMIs, APR & CIBIL",
    headlineEnd: " before you borrow.",
    description:
      "Compare flat vs. reducing interest rates and read RBI Key Fact Statements clearly.",
    primaryCta: {
      label: "Try Loan EMI Explorer",
      href: "#emi-literacy",
    },
    secondaryCta: {
      label: "Credit & Loans Course",
      href: "/courses/understanding-credit-score-and-loans",
    },
    image: "/images/hero-rbi-mumbai.jpg",
    imageAlt:
      "Reserve Bank of India headquarters in Mumbai representing banking, EMI transparency, and borrower literacy",
    locationLabel: "Mumbai · Loan & Interest Literacy",
    keyTakeaway: "Flat vs. reducing rate math · RBI KFS clarity",
  },
  {
    id: "foundations",
    badge: "Financial Education for India",
    headlineStart: "Learn ",
    headlineAccent: "money principles",
    headlineEnd: " in plain language.",
    description:
      "Master UPI budgeting, emergency funds, taxes, and insurance with real rupee examples.",
    primaryCta: { label: "Start free with Email OTP", href: "/login" },
    secondaryCta: { label: "Explore 6 courses", href: "/courses" },
    image: "/images/indian-classroom.jpg",
    imageAlt:
      "Indian students in a classroom building foundational financial habits together",
    locationLabel: "Classroom · Money Foundations",
    keyTakeaway: "Free rupee budgeting & emergency fund courses",
  },
  {
    id: "investing-bse",
    badge: "Investing 101 · Education Only",
    headlineStart: "Understand ",
    headlineAccent: "inflation, SIPs & PPF",
    headlineEnd: " without hype.",
    description:
      "See how compounding, expense ratios, and EPF/PPF work — with zero stock tips.",
    primaryCta: {
      label: "Start Investing 101",
      href: "/courses/investing-101-sips-ppf-and-goals",
    },
    secondaryCta: { label: "Join live Q&A", href: "/live-classes" },
    image: "/images/hero-bse-mumbai.jpg",
    imageAlt:
      "Bombay Stock Exchange building in Mumbai symbolizing long-term capital market literacy",
    locationLabel: "Dalal Street · Long-Term Literacy",
    keyTakeaway: "Real returns after inflation & tax",
  },
  {
    id: "msme-cashflow",
    badge: "MSME & Shop Finance",
    headlineStart: "Keep ",
    headlineAccent: "shop cash & GST",
    headlineEnd: " clean and steady.",
    description:
      "Separate household and shop accounts, check working-capital EMIs, and track GST cash.",
    primaryCta: {
      label: "Explore MSME Finance",
      href: "/courses/business-finance-for-msmes",
    },
    secondaryCta: {
      label: "Free Money Basics",
      href: "/courses/money-basics-indian-households",
    },
    image: "/images/msme-shopkeeper.jpg",
    imageAlt:
      "Indian local shopkeeper managing daily retail inventory and business accounts",
    locationLabel: "Local Business · MSME Cash Flow",
    keyTakeaway: "Owner salary rule & working-capital clarity",
  },
];

const AUTO_ADVANCE_MS = 6500;

export function HeroBannerCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (isPaused || prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(timer);
  }, [isPaused, prefersReducedMotion]);

  const active = HERO_SLIDES[activeIndex] ?? HERO_SLIDES[0]!;

  function goPrev() {
    setActiveIndex(
      (prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length
    );
  }

  function goNext() {
    setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  }

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured financial education tracks"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
      className="relative overflow-hidden border-b border-[var(--border-subtle)] bg-[#0a144f] text-white"
    >
      <div className="pointer-events-none absolute inset-0">
        <AnimatePresence mode="sync">
          <motion.div
            key={active.id}
            initial={
              prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 1.04 }
            }
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            <Image
              src={active.image}
              alt={active.imageAlt}
              fill
              priority={activeIndex === 0}
              sizes="100vw"
              className="object-cover object-center"
            />
          </motion.div>
        </AnimatePresence>

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#081042]/92 via-[#0f1c6b]/85 to-[#1d2ebd]/72"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(239,220,143,0.16),transparent_48%)]"
        />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-18">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="min-w-0 space-y-5 lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={
                  prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={
                  prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }
                }
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="min-w-0 space-y-4"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-white/25 bg-white/12 px-3 py-1 text-xs font-medium text-[#efdc8f] backdrop-blur-xs">
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{active.badge}</span>
                  </span>
                  <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-white/15 bg-[#080e3b]/65 px-3 py-1 text-xs text-slate-200 backdrop-blur-xs">
                    <MapPin className="h-3 w-3 shrink-0 text-[#efdc8f]" aria-hidden="true" />
                    <span className="truncate">{active.locationLabel}</span>
                  </span>
                </div>

                <h1 className="font-[family-name:var(--font-heading)] text-3xl font-bold tracking-tight text-white sm:text-5xl sm:leading-[1.12]">
                  {active.headlineStart}
                  <span className="text-[#efdc8f]">{active.headlineAccent}</span>
                  {active.headlineEnd}
                </h1>

                <p className="max-w-xl text-base leading-relaxed text-slate-100 sm:text-lg">
                  {active.description}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Button
                    size="lg"
                    className="w-full bg-white text-[#0f1c6b] hover:bg-slate-100 sm:w-auto"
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
                    className="w-full border-white/35 bg-[#080e3b]/45 text-white backdrop-blur-xs hover:bg-white/20 sm:w-auto"
                    asChild
                  >
                    <Link href={active.secondaryCta.href}>
                      {active.secondaryCta.label}
                    </Link>
                  </Button>
                </div>
              </motion.div>
            </AnimatePresence>

            <p className="inline-flex max-w-full items-center gap-2 rounded-lg border border-white/15 bg-[#080e3b]/60 px-3 py-1.5 text-xs font-medium text-[#efdc8f] backdrop-blur-xs">
              <span
                aria-hidden="true"
                className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-[#efdc8f]"
              />
              <span>{active.keyTakeaway}</span>
            </p>
          </div>

          <div className="min-w-0 lg:col-span-5">
            <InteractiveHeroPreview />
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4">
          <div
            role="tablist"
            aria-label="Choose hero slide"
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
                  aria-label={`Slide ${idx + 1}: ${slide.locationLabel}`}
                  onClick={() => setActiveIndex(idx)}
                  className={`flex cursor-pointer items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
                    isSelected
                      ? "bg-white text-[#0f1c6b] shadow-sm"
                      : "bg-white/12 text-slate-200 hover:bg-white/22"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isSelected ? "bg-[#1d2ebd]" : "bg-[#efdc8f]"
                    }`}
                  />
                  <span className="hidden sm:inline">
                    {slide.locationLabel.split("·")[1]?.trim() ??
                      slide.locationLabel}
                  </span>
                  <span className="sm:hidden">{idx + 1}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous banner slide"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-[#080e3b]/60 text-white transition-colors hover:bg-white/20"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next banner slide"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-[#080e3b]/60 text-white transition-colors hover:bg-white/20"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <span className="sr-only">{BRAND.disclaimer}</span>
    </section>
  );
}
