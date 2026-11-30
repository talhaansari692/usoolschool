export default function Loading() {
  return (
    <div
      className="mx-auto max-w-7xl space-y-6 px-4 py-12 sm:px-6 lg:px-8"
      aria-busy="true"
      aria-label="Loading content"
    >
      <div className="h-8 w-56 animate-pulse rounded-lg bg-[var(--bg-surface-muted)]" />
      <div className="h-44 w-full animate-pulse rounded-2xl bg-[var(--bg-surface-muted)]" />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-52 animate-pulse rounded-2xl bg-[var(--bg-surface-muted)]"
          />
        ))}
      </div>
    </div>
  );
}
