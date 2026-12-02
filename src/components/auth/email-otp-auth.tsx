"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, KeyRound, Mail, User } from "lucide-react";
import { PoweredByF2 } from "@/components/brand/powered-by-f2";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type Step = "email" | "otp" | "name";

export function EmailOtpAuth() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [devCode, setDevCode] = useState<string | null>(null);
  const [onboardingDone, setOnboardingDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSendOtp(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setDevCode(null);

    try {
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        devPreviewCode?: string;
      };
      if (!res.ok) {
        setError(data.error ?? "Unable to send code.");
        return;
      }
      if (data.devPreviewCode) {
        setDevCode(data.devPreviewCode);
      }
      setStep("otp");
    } catch {
      setError("Network error while sending verification code.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        needsName?: boolean;
        onboardingCompleted?: boolean;
        error?: string;
      };
      if (!res.ok) {
        setError(data.error ?? "Invalid verification code.");
        return;
      }

      const completed = Boolean(data.onboardingCompleted);
      setOnboardingDone(completed);

      if (data.needsName) {
        setStep("name");
        return;
      }

      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("usool-auth-changed"));
      }
      router.push(completed ? "/dashboard" : "/onboarding");
      router.refresh();
    } catch {
      setError("Network error while verifying code.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveName(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setError(data.error ?? "Could not save your name.");
        return;
      }
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("usool-auth-changed"));
      }
      router.push(onboardingDone ? "/dashboard" : "/onboarding");
      router.refresh();
    } catch {
      setError("Network error while saving your profile.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-md shadow-lg">
      <CardHeader className="space-y-2">
        <CardTitle className="text-2xl">
          {step === "email"
            ? "Sign in or create account"
            : step === "otp"
              ? "Enter verification code"
              : "What should we call you?"}
        </CardTitle>
        <CardDescription>
          {step === "email"
            ? "Enter your email address. We will send a 6-digit one-time code — no password needed."
            : step === "otp"
              ? `We sent a 6-digit code to ${email}.`
              : "Your email is verified. Add your name to personalize your learning profile and certificates."}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {devCode && step === "otp" && (
          <div className="rounded-xl border border-[var(--success-border)] bg-[var(--success-bg)] p-3 text-xs text-[var(--success)]">
            <p className="font-semibold">Development Mode Preview</p>
            <p className="mt-0.5">
              Resend API key is not configured locally. Use code:{" "}
              <strong className="font-mono text-sm">{devCode}</strong>
            </p>
          </div>
        )}

        {step === "email" && (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label
                htmlFor="otp-email"
                className="mb-1.5 block text-sm font-medium text-[var(--ink-primary)]"
              >
                Email address
              </label>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
                  aria-hidden="true"
                />
                <input
                  id="otp-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="h-11 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] pr-3.5 pl-10 text-sm text-[var(--ink-primary)]"
                />
              </div>
            </div>
            <Button type="submit" size="lg" className="w-full" disabled={loading}>
              {loading ? "Sending code..." : "Send 6-digit OTP"}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </form>
        )}

        {step === "otp" && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div>
              <label
                htmlFor="otp-code"
                className="mb-1.5 block text-sm font-medium text-[var(--ink-primary)]"
              >
                6-digit code
              </label>
              <div className="relative">
                <KeyRound
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
                  aria-hidden="true"
                />
                <input
                  id="otp-code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="\d{6}"
                  maxLength={6}
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="123456"
                  className="h-11 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] pr-3.5 pl-10 font-mono text-base tracking-widest text-[var(--ink-primary)]"
                />
              </div>
            </div>

            <Button type="submit" size="lg" className="w-full" disabled={loading}>
              {loading ? "Verifying..." : "Verify & continue"}
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            </Button>

            <div className="flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => {
                  setStep("email");
                  setCode("");
                  setError(null);
                }}
                className="cursor-pointer font-medium text-[var(--ink-muted)] hover:text-[var(--primary)]"
              >
                Change email
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={handleSendOtp}
                className="cursor-pointer font-medium text-[var(--primary)] hover:underline"
              >
                Resend code
              </button>
            </div>
          </form>
        )}

        {step === "name" && (
          <form onSubmit={handleSaveName} className="space-y-4">
            <div>
              <label
                htmlFor="learner-name"
                className="mb-1.5 block text-sm font-medium text-[var(--ink-primary)]"
              >
                Your full name
              </label>
              <div className="relative">
                <User
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
                  aria-hidden="true"
                />
                <input
                  id="learner-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Priya Verma"
                  className="h-11 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] pr-3.5 pl-10 text-sm text-[var(--ink-primary)]"
                />
              </div>
            </div>
            <Button type="submit" size="lg" className="w-full" disabled={loading}>
              {loading ? "Saving..." : "Continue"}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </form>
        )}

        {error && (
          <p
            role="alert"
            className="rounded-lg border border-[var(--error-border)] bg-[var(--error-bg)] px-3 py-2 text-xs font-medium text-[var(--error)]"
          >
            {error}
          </p>
        )}
      </CardContent>

      <CardFooter className="flex flex-col items-center gap-3 border-t border-[var(--border-subtle)] pt-4">
        <PoweredByF2 size="sm" />
      </CardFooter>
    </Card>
  );
}
