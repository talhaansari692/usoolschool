"use client";

import { useEffect } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled route error:", error.digest ?? "unknown");
  }, [error]);

  return (
    <div data-tone="coral" className="editorial-panel mx-4 my-10 flex max-w-xl flex-col items-center justify-center rounded-2xl px-5 py-16 text-center sm:mx-auto">
      <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-[var(--error-border)] bg-[var(--error-bg)] text-[var(--error)]">
        <AlertTriangle className="h-6 w-6" aria-hidden="true" />
      </span>
      <h1 className="mt-4 font-[family-name:var(--font-heading)] text-2xl font-bold text-[var(--ink-primary)]">
        Something went wrong
      </h1>
      <p className="mt-2 text-sm text-[var(--ink-muted)]">
        We could not load this page right now. Please try again.
      </p>
      <Button type="button" onClick={reset} className="mt-6">
        <RotateCcw className="h-4 w-4" aria-hidden="true" />
        Try again
      </Button>
    </div>
  );
}
