"use client";

import { useState } from "react";
import {
  BookOpen,
  Briefcase,
  CheckCircle2,
  DollarSign,
  GraduationCap,
} from "lucide-react";

const CATEGORIES = [
  {
    id: "skills",
    label: "Skills",
    icon: Briefcase,
    headline: "Career & Tech Skills",
    highlight: "Job-ready",
    points: [
      "Communication, productivity & digital tools",
      "Short 10-minute video lessons with live Q&A",
    ],
  },
  {
    id: "business",
    label: "Business",
    icon: BookOpen,
    headline: "Business & Startups",
    highlight: "Practical",
    points: [
      "Operations, GST, cash flow & growth fundamentals",
      "Real examples from Indian businesses",
    ],
  },
  {
    id: "academics",
    label: "Academics",
    icon: GraduationCap,
    headline: "Academic Foundations",
    highlight: "Clear concepts",
    points: [
      "Deep understanding — not rote memorisation",
      "Structured modules & self-check quizzes",
    ],
  },
  {
    id: "finance",
    label: "Finance",
    icon: DollarSign,
    headline: "Money & Financial Literacy",
    highlight: "Everyday India",
    points: [
      "Budgeting, credit scores, loans & taxes",
      "Plain language with zero jargon",
    ],
  },
] as const;

export function InteractiveHeroPreview() {
  const [activeId, setActiveId] =
    useState<(typeof CATEGORIES)[number]["id"]>("skills");
  const active = CATEGORIES.find((c) => c.id === activeId) ?? CATEGORIES[0]!;

  return (
    <div className="min-w-0 w-full rounded-2xl border border-emerald-400/20 bg-emerald-950/92 p-4 shadow-2xl backdrop-blur-sm sm:p-6">
      <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
        What do you want to learn?
      </p>

      <div
        role="tablist"
        aria-label="Learning categories"
        className="mt-3 grid grid-cols-4 gap-1.5 rounded-xl bg-white/10 p-1"
      >
        {CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const isSelected = cat.id === activeId;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveId(cat.id)}
              className={`flex min-w-0 cursor-pointer flex-col items-center gap-1 rounded-lg px-1 py-2 text-[11px] font-semibold transition-colors ${
                isSelected
                  ? "bg-emerald-700 text-white shadow-sm"
                  : "text-emerald-100/80 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{cat.label}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/5 px-3.5 py-3">
          <p className="font-[family-name:var(--font-heading)] text-sm font-bold text-white sm:text-base">
            {active.headline}
          </p>
          <span className="rounded-lg bg-[#efdc8f]/15 px-2.5 py-1 text-xs font-semibold text-[#efdc8f]">
            {active.highlight}
          </span>
        </div>
        <ul className="space-y-2 text-sm text-slate-100">
          {active.points.map((point) => (
            <li key={point} className="flex items-start gap-2">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-[#4ade80]"
                aria-hidden="true"
              />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
