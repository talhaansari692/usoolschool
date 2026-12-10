"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { SUPPORT_TOPICS } from "@/lib/support/requests";

const field = "mt-1.5 block w-full rounded-lg border border-border-strong bg-surface px-3 py-2.5 text-base font-normal text-ink";

export function SupportForm({ email }: { email: string }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ error: boolean; text: string } | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    const form = event.currentTarget;
    const values = new FormData(form);
    setSaving(true);
    setFeedback(null);
    try {
      const response = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: values.get("topic"), message: values.get("message") }),
      });
      if (!response.ok) {
        const result = await response.json();
        setFeedback({ error: true, text: result.error || "Could not send your request. Try again." });
        return;
      }

      form.reset();
      setFeedback({ error: false, text: "Your support request was sent." });
      router.refresh();
    } catch {
      setFeedback({ error: true, text: "Could not send your request. Try again." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form aria-labelledby="new-support-request" onSubmit={submit} className="space-y-4 rounded-2xl border border-border-subtle bg-surface p-5 sm:p-6">
      <div className="space-y-1">
        <h2 id="new-support-request" className="font-heading text-lg font-semibold">New request</h2>
        <p className="break-words text-sm text-ink-muted">The support team can reply to {email}.</p>
      </div>
      <fieldset disabled={saving} className="space-y-4">
        <label className="block text-sm font-semibold">
          Topic
          <select name="topic" defaultValue="" required className={field}>
            <option value="" disabled>Choose a topic</option>
            {SUPPORT_TOPICS.map((topic) => <option key={topic}>{topic}</option>)}
          </select>
        </label>
        <label className="block text-sm font-semibold">
          How can we help?
          <textarea name="message" rows={5} required minLength={10} maxLength={2000} className={field} />
        </label>
      </fieldset>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={saving}>{saving ? "Sending…" : "Send request"}</Button>
        {feedback && (
          <p role={feedback.error ? "alert" : "status"} className={feedback.error ? "text-sm text-error" : "text-sm text-success"}>
            {feedback.text}
          </p>
        )}
      </div>
    </form>
  );
}
