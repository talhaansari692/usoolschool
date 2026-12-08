"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { AlertCircle, ArrowRight, Calculator, Percent, Scale } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { compareFlatVsReducing, formatInr } from "@/lib/finance/emi";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const PRESETS = [
  { label: "Bike ₹1L", principal: 100000, rate: 11.5, months: 24 },
  { label: "Personal ₹5L", principal: 500000, rate: 13, months: 36 },
  { label: "MSME ₹10L", principal: 1000000, rate: 14, months: 48 },
  { label: "Home ₹25L", principal: 2500000, rate: 8.75, months: 180 },
] as const;

export function EmiLiteracyCalculator() {
  const [principal, setPrincipal] = useState(500000);
  const [rate, setRate] = useState(12);
  const [months, setMonths] = useState(36);

  const comparison = useMemo(
    () => compareFlatVsReducing(principal, rate, months),
    [principal, rate, months]
  );

  const { reducing } = comparison;
  const principalPct = Math.max(
    0,
    Math.min(100, 100 - reducing.interestSharePercent)
  );

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <Card className="min-w-0 w-full lg:col-span-6">
        <CardHeader className="space-y-3 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge>EMI &amp; Interest Tool</Badge>
            <span className="text-xs font-medium text-[var(--ink-muted)]">
              Reducing vs. Flat
            </span>
          </div>
          <CardTitle className="flex items-center gap-2 text-xl sm:text-2xl">
            <Calculator className="h-5 w-5 shrink-0 text-[var(--primary)]" aria-hidden="true" />
            <span>Check your real loan cost</span>
          </CardTitle>

          <div className="flex flex-wrap gap-2 pt-1">
            {PRESETS.map((preset) => (
              <Button
                key={preset.label}
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  setPrincipal(preset.principal);
                  setRate(preset.rate);
                  setMonths(preset.months);
                }}
              >
                {preset.label}
              </Button>
            ))}
          </div>
        </CardHeader>

        <CardContent className="space-y-5 p-5 pt-0 sm:p-6 sm:pt-0">
          <div>
            <div className="mb-1.5 flex items-center justify-between text-sm">
              <label
                htmlFor="emi-principal"
                className="font-semibold text-[var(--ink-primary)]"
              >
                Loan Amount
              </label>
              <span className="font-[family-name:var(--font-heading)] font-bold text-[var(--primary)]">
                {formatInr(principal)}
              </span>
            </div>
            <input
              id="emi-principal"
              type="range"
              min={50000}
              max={2500000}
              step={25000}
              value={principal}
              onChange={(e) => setPrincipal(Number(e.target.value))}
              className="w-full cursor-pointer"
            />
            <div className="mt-1 flex justify-between text-[11px] text-[var(--ink-muted)]">
              <span>₹50,000</span>
              <span>₹25,00,000</span>
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between text-sm">
              <label
                htmlFor="emi-rate"
                className="font-semibold text-[var(--ink-primary)]"
              >
                Interest Rate
              </label>
              <span className="font-[family-name:var(--font-heading)] font-bold text-[var(--primary)]">
                {rate}% p.a.
              </span>
            </div>
            <input
              id="emi-rate"
              type="range"
              min={6}
              max={24}
              step={0.25}
              value={rate}
              onChange={(e) => setRate(Number(e.target.value))}
              className="w-full cursor-pointer"
            />
            <div className="mt-1 flex justify-between text-[11px] text-[var(--ink-muted)]">
              <span>6%</span>
              <span>24%</span>
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between text-sm">
              <label
                htmlFor="emi-months"
                className="font-semibold text-[var(--ink-primary)]"
              >
                Tenure
              </label>
              <span className="font-[family-name:var(--font-heading)] font-bold text-[var(--primary)]">
                {months} mo ({(months / 12).toFixed(1)} yrs)
              </span>
            </div>
            <input
              id="emi-months"
              type="range"
              min={6}
              max={180}
              step={6}
              value={months}
              onChange={(e) => setMonths(Number(e.target.value))}
              className="w-full cursor-pointer"
            />
            <div className="mt-1 flex justify-between text-[11px] text-[var(--ink-muted)]">
              <span>6 mo</span>
              <span>15 yrs</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex min-w-0 w-full flex-col gap-5 lg:col-span-6">
        <Card className="min-w-0 w-full border-emerald-700/30 bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-800 text-white">
          <CardHeader className="p-5 pb-3 sm:p-6 sm:pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold tracking-wider uppercase text-amber-300">
                Reducing-Balance EMI
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-xs">
                <Percent className="h-3 w-3 text-amber-300" aria-hidden="true" />
                {rate}% reducing p.a.
              </span>
            </div>
            <p className="mt-1 font-[family-name:var(--font-heading)] text-3xl font-bold text-white sm:text-4xl">
              {formatInr(reducing.monthlyEmi)}
              <span className="text-base font-normal text-slate-200"> / mo</span>
            </p>
          </CardHeader>

          <CardContent className="space-y-4 p-5 pt-0 sm:p-6 sm:pt-0">
            <div className="grid grid-cols-1 gap-3 rounded-xl border border-white/15 bg-white/10 p-3.5 text-xs sm:grid-cols-3">
              <div>
                <p className="text-slate-300">Principal</p>
                <p className="mt-0.5 text-sm font-bold text-white">
                  {formatInr(reducing.principal)}
                </p>
              </div>
              <div>
                <p className="text-slate-300">Total Interest</p>
                <p className="mt-0.5 text-sm font-bold text-[#efdc8f]">
                  {formatInr(reducing.totalInterest)}
                </p>
              </div>
              <div>
                <p className="text-slate-300">Total Payable</p>
                <p className="mt-0.5 text-sm font-bold text-white">
                  {formatInr(reducing.totalPayable)}
                </p>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-slate-200">
                <span>Principal ({principalPct.toFixed(0)}%)</span>
                <span>
                  Interest ({reducing.interestSharePercent.toFixed(0)}%)
                </span>
              </div>
              <div className="flex h-3 overflow-hidden rounded-full bg-white/15">
                <motion.div
                  className="h-full bg-white"
                  animate={{ width: `${principalPct}%` }}
                  transition={{ duration: 0.3 }}
                />
                <motion.div
                  className="h-full bg-[#efdc8f]"
                  animate={{ width: `${reducing.interestSharePercent}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="min-w-0 w-full">
          <CardHeader className="p-5 pb-2 sm:p-6 sm:pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Scale className="h-4 w-4 shrink-0 text-[var(--primary)]" aria-hidden="true" />
              <span>{rate}% Flat vs. {rate}% Reducing</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 p-5 pt-0 text-sm text-[var(--ink-secondary)] sm:p-6 sm:pt-0">
            <div className="grid gap-3 rounded-xl border border-[var(--warning-border)] bg-[var(--warning-bg)] p-3.5 sm:grid-cols-2">
              <div>
                <p className="text-xs font-medium text-[var(--warning)]">
                  Quoted {rate}% FLAT rate
                </p>
                <p className="mt-0.5 font-[family-name:var(--font-heading)] text-lg font-bold text-[var(--ink-primary)]">
                  {formatInr(comparison.flatMonthlyEmi)} / mo
                </p>
                <p className="text-xs text-[var(--ink-muted)]">
                  True APR ≈{" "}
                  <strong>{comparison.approximateEffectiveAprPercent}% p.a.</strong>
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-[var(--warning)]">
                  Extra interest paid
                </p>
                <p className="mt-0.5 font-[family-name:var(--font-heading)] text-lg font-bold text-[var(--error)]">
                  +{formatInr(comparison.extraInterestPaidOnFlat)}
                </p>
                <p className="text-xs text-[var(--ink-muted)]">
                  Always check APR in RBI KFS.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p className="flex items-center gap-1.5 text-xs text-[var(--ink-muted)]">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{BRAND.disclaimer}</span>
              </p>
              <Button size="sm" asChild>
                <Link href="/courses/understanding-credit-score-and-loans">
                  Learn loan math
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
