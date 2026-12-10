"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatRupeesFromPaise } from "@/lib/catalog/courses";
import type { ManagedLiveClass } from "@/lib/live-classes/repository";
import { formatLiveClassDate } from "@/lib/live-classes/schedule";

const field = "mt-1.5 block w-full min-w-0 rounded-lg border border-border-strong bg-surface px-3 py-2 text-sm font-normal text-ink";

export function LiveClassesPanel({ classes, canSchedule, dbConnected, onRefresh }: {
  classes: ManagedLiveClass[];
  canSchedule: boolean;
  dbConnected: boolean;
  onRefresh: () => Promise<void>;
}) {
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ error: boolean; text: string } | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState<string | null>(null);

  async function runRequest(path: string, method: "POST" | "PATCH" | "DELETE", message: string, body?: object) {
    setNotice(null);
    setSaving(true);
    try {
      const response = await fetch(path, {
        method,
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      if (!response.ok) {
        const result = await response.json();
        setNotice({ error: true, text: result.error || "Could not update the live class." });
        return false;
      }
      setEditing(null);
      setCancelling(null);
      setNotice({ error: false, text: message });
      // A refresh failure must not make a completed mutation look unsuccessful.
      await onRefresh().catch(() => {});
      return true;
    } catch {
      setNotice({ error: true, text: "Could not connect. Try again." });
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function schedule(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const startsAt = new Date(`${values.get("startsAt")}+05:30`);
    if (Number.isNaN(startsAt.getTime())) {
      setNotice({ error: true, text: "Enter a valid start date and time." });
      return;
    }
    const done = await runRequest("/api/admin/live-classes", "POST", "Live class scheduled.", {
      titleEn: values.get("title"),
      topicTag: values.get("topic"),
      description: values.get("description"),
      hostName: values.get("host"),
      hostRole: values.get("role"),
      startsAtIso: startsAt.toISOString(),
      meetingUrl: values.get("meetingUrl"),
      durationMin: Number(values.get("duration")),
      capacity: Number(values.get("capacity")),
      priceRupees: Number(values.get("price")),
    });
    if (done) form.reset();
  }

  function updateMeeting(event: FormEvent<HTMLFormElement>, slug: string) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    void runRequest(`/api/admin/live-classes/${encodeURIComponent(slug)}`, "PATCH",
      "Meeting link updated.", { meetingUrl: values.get("meetingUrl") });
  }

  return (
    <div className="space-y-4" role="tabpanel" aria-label="Live Classes">
      {!dbConnected && <p role="status" className="text-sm text-ink-muted">Live classes require a database connection.</p>}
      {notice && <p role={notice.error ? "alert" : "status"} className={notice.error ? "text-sm text-error" : "text-sm text-success"}>{notice.text}</p>}
      <div className={canSchedule ? "grid items-start gap-5 xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]" : "grid gap-5"}>
        {canSchedule && (
          <Card>
            <CardHeader>
              <CardTitle>Schedule live class</CardTitle>
              <CardDescription>Choose the time, meeting link and number of seats.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={schedule}>
                <fieldset className="grid gap-3 sm:grid-cols-2" disabled={saving || !dbConnected}>
                  <label className="text-sm font-semibold sm:col-span-2">Class title<input name="title" required minLength={4} maxLength={160} className={field} /></label>
                  <label className="text-sm font-semibold">Topic<input name="topic" required minLength={2} maxLength={60} className={field} /></label>
                  <label className="text-sm font-semibold">Starts at (IST)<input name="startsAt" type="datetime-local" required className={field} /></label>
                  <label className="text-sm font-semibold">Host name<input name="host" required minLength={2} maxLength={80} className={field} /></label>
                  <label className="text-sm font-semibold">Host role<input name="role" required minLength={2} maxLength={100} className={field} /></label>
                  <label className="text-sm font-semibold">Duration (minutes)<input name="duration" type="number" min={15} max={360} defaultValue={60} required className={field} /></label>
                  <label className="text-sm font-semibold">Seats<input name="capacity" type="number" min={5} max={5000} defaultValue={100} required className={field} /></label>
                  <label className="text-sm font-semibold">Price (₹, 0 for free)<input name="price" type="number" min={0} max={100000} step={0.01} defaultValue={0} required className={field} /></label>
                  <label className="text-sm font-semibold sm:col-span-2">HTTPS meeting link<input name="meetingUrl" type="url" maxLength={1000} required className={field} /></label>
                  <label className="text-sm font-semibold sm:col-span-2">Class agenda<textarea name="description" rows={3} required minLength={5} maxLength={600} className={field} /></label>
                  <Button type="submit" className="sm:col-span-2">{saving ? "Saving…" : "Schedule class"}</Button>
                </fieldset>
              </form>
            </CardContent>
          </Card>
        )}
        <Card>
          <CardHeader>
            <CardTitle>{canSchedule ? "Your live classes" : "Live classes"}</CardTitle>
            <CardDescription>{canSchedule ? "Manage the classes you’ve scheduled." : "Manage instructor-scheduled classes."}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {classes.length === 0 && <p className="text-sm text-ink-muted">No upcoming classes to show.</p>}
            {classes.map((session) => (
              <article key={session.slug} className="space-y-2 rounded-xl border border-border-subtle bg-canvas p-4">
                <h4 className="text-balance text-sm font-semibold">{session.titleEn}</h4>
                <p className="text-xs text-ink-muted">
                  {formatLiveClassDate(session.startsAtIso)} · {session.registrationCount} / {session.capacity} seats reserved · {formatRupeesFromPaise(session.pricePaise)}
                </p>
                {editing === session.slug ? (
                  <form onSubmit={(event) => updateMeeting(event, session.slug)} className="space-y-2">
                    <label className="block text-sm font-semibold">
                      HTTPS meeting link
                      <input name="meetingUrl" type="url" defaultValue={session.meetingUrl} required maxLength={1000} className={field} />
                    </label>
                    <Button size="sm" type="submit" disabled={saving}>Save link</Button>
                  </form>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {session.meetingUrl && (
                      <Button size="sm" variant="secondary" asChild>
                        <a href={session.meetingUrl} target="_blank" rel="noreferrer">Open meeting</a>
                      </Button>
                    )}
                    <Button size="sm" variant="outline" disabled={saving || !dbConnected} onClick={() => { setEditing(session.slug); setCancelling(null); }}>
                      {session.meetingUrl ? "Edit meeting link" : "Add meeting link"}
                    </Button>
                    {!session.hasPaidReservations && (
                      <Button size="sm" variant="ghost" disabled={saving || !dbConnected} onClick={() => setCancelling(session.slug)}>Cancel class</Button>
                    )}
                  </div>
                )}
                {session.hasPaidReservations && <p className="text-xs text-ink-muted">Contact platform support to cancel a class with paid bookings or open checkouts.</p>}
                {cancelling === session.slug && (
                  <div className="space-y-2" aria-label="Confirm cancellation">
                    <p className="text-sm text-ink-muted">Learners will see this class as cancelled.</p>
                    <div className="flex flex-wrap gap-2">
                      <Button size="sm" variant="outline" onClick={() => setCancelling(null)}>Keep class</Button>
                      <Button size="sm" variant="destructive" disabled={saving} onClick={() => {
                        void runRequest(`/api/admin/live-classes/${encodeURIComponent(session.slug)}`, "DELETE", "Live class cancelled.");
                      }}>Confirm cancellation</Button>
                    </div>
                  </div>
                )}
              </article>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
