import Image from "next/image";
import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/utils";

interface PoweredByF2Props {
  className?: string;
  forceSurface?: "light" | "dark";
  size?: "sm" | "md";
}

/**
 * Displays "Powered by F2 Fintech" using the official light/dark F2 logos
 * without distorting or recolouring the original brand artwork.
 */
export function PoweredByF2({
  className,
  forceSurface,
  size = "md",
}: PoweredByF2Props) {
  const dimension = size === "sm" ? 28 : 36;

  return (
    <a
      href={BRAND.parentUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex items-center gap-2 rounded-lg px-2 py-1 transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]",
        className
      )}
      aria-label="Powered by F2 Fintech (opens in a new tab)"
    >
      <span
        className={cn(
          "text-xs font-medium",
          forceSurface === "dark"
            ? "text-slate-300"
            : forceSurface === "light"
              ? "text-slate-600"
              : "text-[var(--ink-muted)]"
        )}
      >
        {BRAND.poweredByLabel}
      </span>

      {forceSurface !== "dark" && (
        <Image
          src={BRAND.logos.f2Light}
          alt="F2 Fintech"
          width={dimension}
          height={dimension}
          className={cn(
            "object-contain",
            forceSurface === "light" ? "block" : "block dark:hidden"
          )}
        />
      )}

      {forceSurface !== "light" && (
        <Image
          src={BRAND.logos.f2Dark}
          alt="F2 Fintech"
          width={dimension}
          height={dimension}
          className={cn(
            "object-contain",
            forceSurface === "dark" ? "block" : "hidden dark:block"
          )}
        />
      )}

      <span
        className={cn(
          "font-[family-name:var(--font-heading)] text-sm font-semibold tracking-tight",
          forceSurface === "dark"
            ? "text-white"
            : forceSurface === "light"
              ? "text-[#0f1c6b]"
              : "text-[var(--ink-primary)]"
        )}
      >
        {BRAND.parentName}
      </span>
    </a>
  );
}
