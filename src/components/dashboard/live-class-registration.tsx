"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { formatRupeesFromPaise } from "@/lib/catalog/courses";
import { LIVE_CLASSES_PATH } from "@/lib/live-classes/schedule";

export function LiveClassRegistration({ slug, pricePaise, pending }: {
  slug: string;
  pricePaise: number;
  pending: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ error: boolean; text: string } | null>(null);

  async function register() {
    setLoading(true);
    setFeedback(null);
    const action = pricePaise > 0 ? "checkout" : "register";
    try {
      const response = await fetch(`/api/live-classes/${encodeURIComponent(slug)}/${action}`, { method: "POST" });
      const result = await response.json();
      if (!response.ok) {
        setFeedback({ error: true, text: result.error || "Could not reserve your seat. Try again." });
        return;
      }
      if (result.status === "checkout") {
        window.location.assign(result.url);
        return;
      }
      if (result.registered || result.status === "registered") {
        router.push(`${LIVE_CLASSES_PATH}?reserved=${encodeURIComponent(slug)}#class-${encodeURIComponent(slug)}`);
        return;
      }
      setFeedback({ error: false, text: "We’re checking your checkout. Try again shortly to continue." });
      router.refresh();
    } catch {
      setFeedback({ error: true, text: "Could not connect. Try again." });
    } finally {
      setLoading(false);
    }
  }

  const label = pricePaise <= 0 ? "Reserve free seat" : pending ? "Resume checkout" : `Pay ${formatRupeesFromPaise(pricePaise)} & reserve`;
  return (
    <div className="space-y-2">
      <Button onClick={register} disabled={loading}>{loading ? "Please wait…" : label}</Button>
      {feedback && <p role={feedback.error ? "alert" : "status"} className={feedback.error ? "text-sm text-error" : "text-sm text-ink-muted"}>{feedback.text}</p>}
    </div>
  );
}
