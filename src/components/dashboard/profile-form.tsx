"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import type { PreferredLanguage } from "@/lib/db/models/user";
import { cn } from "@/lib/utils";

const fieldClass = "mt-1.5 block min-h-11 w-full rounded-lg border border-border-strong bg-surface px-3 py-2 text-base font-normal text-ink";

export function ProfileForm({
  name, email, city, occupation, preferredLanguage,
}: {
  name: string;
  email: string;
  city: string;
  occupation: string;
  preferredLanguage: PreferredLanguage;
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ error: boolean; text: string } | null>(null);

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const values = new FormData(event.currentTarget);
    const details = {
      name: String(values.get("name")).trim(),
      city: String(values.get("city")).trim(),
      occupation: String(values.get("occupation")).trim(),
      preferredLanguage: values.get("preferredLanguage"),
    };
    setMessage(null);
    setSaving(true);

    try {
      const response = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(details),
      });
      const result = await response.json();
      if (!response.ok) {
        setMessage({ error: true, text: result.error || "Could not save your profile. Try again." });
        return;
      }
      setMessage({ error: false, text: "Profile saved." });
      router.refresh();
    } catch {
      setMessage({ error: true, text: "Could not save your profile. Try again." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form aria-labelledby="personal-details" onSubmit={saveProfile} className="space-y-4 rounded-2xl border border-border-subtle bg-surface p-5 sm:p-6">
      <h2 id="personal-details" className="font-heading text-base font-semibold">Personal details</h2>
      <fieldset disabled={saving} className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-semibold">
          Full name
          <input name="name" autoComplete="name" defaultValue={name} required minLength={2} maxLength={80} className={fieldClass} />
        </label>
        <label className="text-sm font-semibold">
          Email
          <input type="email" readOnly value={email} className={cn(fieldClass, "bg-surface-muted text-ink-muted")} />
        </label>
        <label className="text-sm font-semibold">
          City <span className="font-normal text-ink-muted">(optional)</span>
          <input name="city" autoComplete="address-level2" defaultValue={city} maxLength={80} className={fieldClass} />
        </label>
        <label className="text-sm font-semibold">
          Occupation <span className="font-normal text-ink-muted">(optional)</span>
          <input name="occupation" autoComplete="organization-title" defaultValue={occupation} maxLength={80} className={fieldClass} />
        </label>
        <label className="text-sm font-semibold">
          Preferred language
          <select name="preferredLanguage" defaultValue={preferredLanguage} className={fieldClass}>
            <option value="EN">English</option>
            <option value="HI" lang="hi">हिन्दी</option>
          </select>
        </label>
      </fieldset>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save changes"}</Button>
        {message && <p role={message.error ? "alert" : "status"} className={message.error ? "text-sm text-error" : "text-sm text-success"}>{message.text}</p>}
      </div>
    </form>
  );
}
