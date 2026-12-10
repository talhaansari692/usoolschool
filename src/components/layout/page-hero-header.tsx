import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { EditorialMotif, type EditorialTone } from "@/components/layout/editorial-motif";
import { cn } from "@/lib/utils";

export function PageHeroHeader({
  badge,
  title,
  highlight,
  description,
  actions,
  tone = "green",
  maxWidthClass = "max-w-7xl",
}: {
  badge?: string;
  title: string;
  highlight?: string;
  description?: string;
  actions?: ReactNode;
  tone?: EditorialTone;
  maxWidthClass?: string;
}) {
  return (
    <section data-tone={tone} className="editorial-panel overflow-hidden border-b border-border-subtle">
      <div className={cn("relative isolate mx-auto flex flex-col gap-5 px-4 py-8 sm:px-6 sm:py-12 lg:px-8", maxWidthClass)}>
        {tone !== "linen" && (
          <EditorialMotif className="absolute right-6 bottom-0 -z-10 hidden max-w-61 md:block lg:right-8 lg:max-w-80" />
        )}
        <div className={cn("max-w-2xl space-y-2.5", tone !== "linen" && "md:max-w-[61%]")}>
          {badge && <Badge variant="outline" className="editorial-emphasis bg-surface">{badge}</Badge>}
          <h1 className="font-heading text-3xl font-extrabold leading-tight text-ink sm:text-5xl">
            {title}{highlight && <> <span className="editorial-emphasis">{highlight}</span></>}
          </h1>
          {description && <p className="text-pretty text-sm leading-relaxed text-ink-secondary sm:text-base">{description}</p>}
        </div>
        {actions && <div>{actions}</div>}
      </div>
    </section>
  );
}
