"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Calculator, CheckCircle2, CreditCard, Percent } from "lucide-react";

const TABS = [
  {
    id: "emi-math",
    label: "EMI Math",
    icon: Calculator,
    headline: "₹5,00,000 loan · 12% p.a.",
    metric: "₹16,607 / mo",
    points: [
      "Save ₹82,142 vs. a 12% flat-rate loan",
      "Check reducing APR in RBI KFS",
    ],
  },
  {
    id: "cibil",
    label: "CIBIL",
    icon: CreditCard,
    headline: "Credit score habits",
    metric: "< 30% usage",
    points: [
      "Pay every EMI & card bill on time",
      "Avoid multiple applications together",
    ],
  },
  {
    id: "prepay",
    label: "Prepay",
    icon: Percent,
    headline: "Close loans faster",
    metric: "0% penalty",
    points: [
      "Zero foreclosure fee on floating loans",
      "1 extra EMI/yr cuts months off tenure",
    ],
  },
] as const;

export function InteractiveHeroPreview() {
  const [activeId, setActiveId] =
    useState<(typeof TABS)[number]["id"]>("emi-math");
  const active = TABS.find((t) => t.id === activeId) ?? TABS[0];

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="min-w-0 w-full rounded-2xl border border-white/15 bg-[#080e3b]/88 p-4 shadow-2xl backdrop-blur-sm sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold tracking-wider uppercase text-[#efdc8f]">
          Quick Finance Check
        </span>
        <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-slate-200">
          Tap a tab
        </span>
      </div>

      <div
        role="tablist"
        aria-label="Loan and credit literacy topics"
        className="mt-3 grid grid-cols-3 gap-1 rounded-xl bg-white/10 p-1"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isSelected = tab.id === activeId;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveId(tab.id)}
              className="relative flex min-w-0 cursor-pointer items-center justify-center gap-1 rounded-lg px-1.5 py-2 text-xs font-semibold text-white transition-colors"
            >
              {isSelected && (
                <motion.span
                  layoutId="hero-tab-pill"
                  transition={{ type: "spring", stiffness: 360, damping: 30 }}
                  className="absolute inset-0 rounded-lg bg-[#1d2ebd] shadow-sm"
                />
              )}
              <span className="relative z-10 flex items-center gap-1 truncate">
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{tab.label}</span>
              </span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={active.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
          className="mt-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/5 px-3.5 py-3">
            <p className="font-[family-name:var(--font-heading)] text-sm font-bold text-white sm:text-base">
              {active.headline}
            </p>
            <span className="rounded-lg bg-[#efdc8f]/15 px-2.5 py-1 text-xs font-semibold text-[#efdc8f]">
              {active.metric}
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
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
}
