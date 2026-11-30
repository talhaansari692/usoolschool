"use client";

import { useState } from "react";
import { CheckCircle2, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("submitting");
    setMessage("");

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, locale: "EN" }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setStatus("error");
        setMessage(data.error ?? "Unable to subscribe right now.");
        return;
      }
      setStatus("success");
      setMessage("Subscribed. You will receive weekly plain-language money notes.");
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <input
          id="newsletter-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="h-11 flex-1 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
        />
        <Button
          type="submit"
          size="lg"
          disabled={status === "submitting"}
          className="shrink-0"
        >
          <Mail className="h-4 w-4" aria-hidden="true" />
          {status === "submitting" ? "Subscribing..." : "Get weekly notes"}
        </Button>
      </div>

      {status === "success" && (
        <p className="flex items-center gap-2 text-xs font-medium text-[var(--success)]">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{message}</span>
        </p>
      )}
      {status === "error" && (
        <p role="alert" className="text-xs font-medium text-[var(--error)]">
          {message}
        </p>
      )}
    </form>
  );
}
