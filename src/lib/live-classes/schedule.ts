export const LIVE_CLASSES_PATH = "/dashboard/live-classes";
export const LIVE_CLASS_REMINDER_MINUTES = 30;
export const LIVE_CLASS_JOIN_MINUTES = 10;
const MINUTE_MS = 60_000;

const indiaDate = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  timeZoneName: "short",
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
});

export function formatLiveClassDate(value: string | Date) {
  return indiaDate.format(new Date(value));
}

export function liveClassHref(slug: string) {
  return `${LIVE_CLASSES_PATH}#class-${encodeURIComponent(slug)}`;
}

export function liveClassLoginHref(slug?: string) {
  const query = new URLSearchParams({ next: "live-classes" });
  if (slug) query.set("session", slug);
  return `/login?${query}`;
}

export function getLiveClassReturn(params: { next?: string; session?: string }) {
  if (params.next !== "live-classes") return undefined;
  const slug = typeof params.session === "string" && /^[a-z0-9-]{3,100}$/.test(params.session)
    ? params.session
    : undefined;
  return slug ? liveClassHref(slug) : LIVE_CLASSES_PATH;
}

export function liveClassOnboardingHref(params: { next?: string; session?: string }) {
  if (!getLiveClassReturn(params)) return "/onboarding";
  return liveClassLoginHref(params.session).replace(/^\/login/, "/onboarding");
}

export function getLiveClassReminderAt(startsAt: Date, registeredAt: Date) {
  const suggested = startsAt.getTime() - LIVE_CLASS_REMINDER_MINUTES * MINUTE_MS;
  const dueAt = Math.max(suggested, registeredAt.getTime() + MINUTE_MS);
  return dueAt < startsAt.getTime() ? new Date(dueAt) : undefined;
}

export function getLiveClassWindow(startsAt: Date, durationMin: number) {
  return {
    opensAt: new Date(startsAt.getTime() - LIVE_CLASS_JOIN_MINUTES * MINUTE_MS),
    endsAt: new Date(startsAt.getTime() + durationMin * MINUTE_MS),
  };
}
