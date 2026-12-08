import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";

export function PageHeroHeader({
  badge,
  title,
  highlight,
  description,
  actions,
  maxWidthClass = "max-w-7xl",
}: {
  badge?: string;
  title: string;
  highlight?: string;
  description?: string;
  actions?: ReactNode;
  maxWidthClass?: string;
}) {
  return (
    <section className="relative overflow-hidden border-b border-[var(--border-subtle)] bg-gradient-to-br from-[#fafcf9] via-white to-[#eef7f1] dark:from-[#071510] dark:via-[#0b1915] dark:to-[#0d1f18]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-emerald-200/35 blur-3xl dark:bg-emerald-900/25"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-orange-200/25 blur-3xl dark:bg-amber-900/15"
      />
      <div
        className={`relative mx-auto flex flex-col justify-between gap-6 px-4 py-10 sm:px-6 sm:py-12 md:flex-row md:items-end lg:px-8 ${maxWidthClass}`}
      >
        <div className="max-w-2xl space-y-2.5">
          {badge && (
            <Badge className="bg-emerald-50 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
              {badge}
            </Badge>
          )}
          <h1 className="font-[family-name:var(--font-heading)] text-3xl font-extrabold tracking-tight text-emerald-950 sm:text-4xl dark:text-white">
            {title}
            {highlight && (
              <>
                {" "}
                <span className="text-orange-600 dark:text-amber-400">
                  {highlight}
                </span>
              </>
            )}
          </h1>
          {description && (
            <p className="text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
              {description}
            </p>
          )}
        </div>
        {actions && <div className="shrink-0">{actions}</div>}
      </div>
    </section>
  );
}
