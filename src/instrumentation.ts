export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { startLiveClassEmailPolling } = await import("@/lib/live-classes/poller");
  startLiveClassEmailPolling();
}
