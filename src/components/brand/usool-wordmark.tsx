import { useId } from "react";
import { cn } from "@/lib/utils";

interface UsoolWordmarkProps {
  className?: string;
  compact?: boolean;
}

/**
 * Architectural geometric mark + editorial wordmark for Usool School.
 * Echoes F2 Fintech's sharp angled geometry (#0f1c6b -> #1d2ebd) paired
 * with a warm gold accent (#d4af5f) representing foundational principles.
 */
export function UsoolWordmark({ className, compact = false }: UsoolWordmarkProps) {
  const uid = useId().replace(/:/g, "");
  const gradBlue = `usool-blue-${uid}`;
  const gradGold = `usool-gold-${uid}`;

  return (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <svg
        width={compact ? 32 : 38}
        height={compact ? 32 : 38}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 drop-shadow-xs"
      >
        <defs>
          <linearGradient
            id={gradBlue}
            x1="4"
            y1="4"
            x2="36"
            y2="36"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#0f1c6b" />
            <stop offset="100%" stopColor="#1d2ebd" />
          </linearGradient>
          <linearGradient
            id={gradGold}
            x1="14"
            y1="20"
            x2="29"
            y2="9"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#d4af5f" />
            <stop offset="100%" stopColor="#f3df9b" />
          </linearGradient>
        </defs>

        <path
          d="M8 4H32L36 8V29.5C36 31.1 35.1 32.6 33.7 33.4L21.5 38.6C20.5 39 19.5 39 18.5 38.6L6.3 33.4C4.9 32.6 4 31.1 4 29.5V8L8 4Z"
          fill={`url(#${gradBlue})`}
        />
        <path
          d="M12.5 11.5H16.5V22.5C16.5 24.4 18.1 26 20 26C21.9 26 23.5 24.4 23.5 22.5V16.5L27.5 12.5V22.5C27.5 26.6 24.1 30 20 30C15.9 30 12.5 26.6 12.5 22.5V11.5Z"
          fill="#FFFFFF"
        />
        <path
          d="M21 17.5L28.5 10H24.2L20.2 14L17.8 11.8L15.2 14.4L21 17.5Z"
          fill={`url(#${gradGold})`}
        />
      </svg>

      <span className="flex flex-col leading-none">
        <span className="flex items-baseline gap-1.5 font-[family-name:var(--font-heading)] tracking-tight">
          <span className="text-[19px] font-extrabold text-[var(--ink-primary)]">
            Usool
          </span>
          <span className="text-[19px] font-semibold text-[var(--primary)]">
            School
          </span>
        </span>
        {!compact && (
          <span className="mt-1 flex items-center gap-1.5 text-[9.5px] font-semibold tracking-[0.18em] uppercase text-[var(--ink-muted)]">
            <span
              aria-hidden="true"
              className="inline-block h-1 w-1 rounded-full bg-[#d4af5f]"
            />
            <span>Financial Principles</span>
          </span>
        )}
      </span>
    </span>
  );
}
