"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

const CONSENT_KEY = "usool_dpdp_consent_v1";
const CONSENT_EVENT = "usool-consent-change";

function getConsentSnapshot(): string | null {
  if (typeof window === "undefined") return "pending";
  try {
    return localStorage.getItem(CONSENT_KEY);
  } catch {
    return "essential-only";
  }
}

function subscribeConsent(callback: () => void) {
  window.addEventListener(CONSENT_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(CONSENT_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function DpdpConsentBanner() {
  const consent = useSyncExternalStore(
    subscribeConsent,
    getConsentSnapshot,
    () => "pending"
  );

  if (consent !== null) {
    return null;
  }

  function saveChoice(mode: "essential-only" | "all") {
    try {
      localStorage.setItem(
        CONSENT_KEY,
        JSON.stringify({
          mode,
          version: "1.0",
          savedAt: new Date().toISOString(),
        })
      );
    } catch {
      // Ignore storage error
    }
    window.dispatchEvent(new Event(CONSENT_EVENT));
  }

  return (
    <aside
      aria-label="Privacy and data consent"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 p-4 shadow-lg backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <ShieldCheck
            className="mt-0.5 h-5 w-5 shrink-0 text-[var(--primary)]"
            aria-hidden="true"
          />
          <p className="text-xs leading-relaxed text-[var(--ink-secondary)] sm:text-sm">
            We collect only the minimum data needed to run your learning account
            in line with India&apos;s DPDP Act. Read our{" "}
            <Link
              href="/privacy"
              className="font-medium text-[var(--primary)] underline underline-offset-4"
            >
              Privacy Policy
            </Link>
            .
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => saveChoice("essential-only")}
          >
            Essential only
          </Button>
          <Button type="button" size="sm" onClick={() => saveChoice("all")}>
            Accept analytics
          </Button>
        </div>
      </div>
    </aside>
  );
}
