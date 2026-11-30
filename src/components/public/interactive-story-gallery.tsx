"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
} from "framer-motion";
import { ArrowRight, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const STORIES = [
  {
    id: "everyday-upi",
    tag: "Everyday Budgeting",
    title: "Small UPI spends to a 6-month buffer",
    location: "Pune & Mumbai",
    image: "/images/indian-chai-break.jpg",
    alt: "Hand holding a glass of Indian masala chai at a neighbourhood roadside tea stall",
    insight:
      "Track daily ₹50–₹150 UPI habits and build a ₹30,000+ emergency cushion.",
    courseHref: "/courses/money-basics-indian-households",
    courseLabel: "Money Basics (Free)",
  },
  {
    id: "msme-shop",
    tag: "MSME & Shopkeepers",
    title: "Keep shop accounts credit-ready",
    location: "Ahmedabad & Jaipur",
    image: "/images/msme-shopkeeper.jpg",
    alt: "Indian shopkeeper at a local neighbourhood store managing daily business",
    insight:
      "Separate shop cash from personal spends for clean GST and working capital.",
    courseHref: "/courses/business-finance-for-msmes",
    courseLabel: "MSME Finance",
  },
  {
    id: "college-learners",
    tag: "Students & First Earners",
    title: "Learn CIBIL & tax rules early",
    location: "Chennai & Bengaluru",
    image: "/images/indian-classroom.jpg",
    alt: "Indian college students seated in a wooden-desk classroom attending a lecture",
    insight:
      "Know card utilization and Form 16 basics before your first salary or EMI.",
    courseHref: "/courses/understanding-credit-score-and-loans",
    courseLabel: "Credit & Loans",
  },
  {
    id: "community-sessions",
    tag: "Bilingual Workshops",
    title: "English & Hindi across India",
    location: "Tier-2 & Tier-3 Towns",
    image: "/images/student-workshop.jpg",
    alt: "Educator leading an interactive student workshop in an Indian classroom",
    insight:
      "Real rupee examples built for students, families, and small merchants.",
    courseHref: "/live-classes",
    courseLabel: "Live Q&A Clinics",
  },
] as const;

export function InteractiveStoryGallery() {
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const imageShiftY = useTransform(scrollYProgress, [0, 1], [-12, 12]);
  const active = STORIES[activeIndex] ?? STORIES[0];

  return (
    <div
      ref={containerRef}
      className="grid gap-6 lg:grid-cols-12 lg:items-center lg:gap-8"
    >
      <div className="min-w-0 lg:col-span-6">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] shadow-lg">
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              initial={{ opacity: 0, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              style={{ y: imageShiftY }}
              className="absolute inset-[-12px]"
            >
              <Image
                src={active.image}
                alt={active.alt}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </motion.div>
          </AnimatePresence>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent"
          />

          <div className="absolute right-4 bottom-4 left-4 flex flex-wrap items-end justify-between gap-2 text-white sm:right-5 sm:bottom-5 sm:left-5">
            <div className="min-w-0 space-y-1">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-medium backdrop-blur-xs">
                <MapPin className="h-3 w-3 shrink-0 text-[#efdc8f]" aria-hidden="true" />
                {active.location}
              </span>
              <p className="font-[family-name:var(--font-heading)] text-base font-bold sm:text-lg">
                {active.title}
              </p>
            </div>
            <Badge variant="primary">{active.tag}</Badge>
          </div>
        </div>
      </div>

      <div className="min-w-0 space-y-3 lg:col-span-6">
        {STORIES.map((story, idx) => {
          const isSelected = idx === activeIndex;
          return (
            <motion.button
              key={story.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              whileHover={{ x: 3 }}
              transition={{ duration: 0.15 }}
              className={`w-full min-w-0 cursor-pointer rounded-2xl border p-4 text-left transition-colors ${
                isSelected
                  ? "border-[var(--primary)] bg-[var(--accent-surface)]/70 shadow-sm"
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold tracking-wide uppercase text-[var(--primary)]">
                  {story.tag}
                </span>
                <span className="text-xs text-[var(--ink-muted)]">
                  {story.location}
                </span>
              </div>
              <p className="mt-1 font-[family-name:var(--font-heading)] text-base font-bold text-[var(--ink-primary)]">
                {story.title}
              </p>
              {isSelected && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  transition={{ duration: 0.2 }}
                  className="mt-2 space-y-2.5"
                >
                  <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                    {story.insight}
                  </p>
                  <Button size="sm" asChild>
                    <Link href={story.courseHref}>
                      {story.courseLabel}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </Button>
                </motion.div>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
