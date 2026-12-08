import { useId } from "react";
import { cn } from "@/lib/utils";

interface UsoolWordmarkProps {
  className?: string;
  compact?: boolean;
}

/**
 * Brand mark & wordmark for Usool School:
 * Emerald open book with golden learner crest symbolizing practical hands-on mastery.
 */
export function UsoolWordmark({ className, compact = false }: UsoolWordmarkProps) {
  const uid = useId().replace(/:/g, "");
  const gradEmerald = `usool-emerald-${uid}`;
  const gradAmber = `usool-amber-${uid}`;

  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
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
            id={gradEmerald}
            x1="4"
            y1="14"
            x2="36"
            y2="36"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#166534" />
            <stop offset="100%" stopColor="#16a34a" />
          </linearGradient>
          <linearGradient
            id={gradAmber}
            x1="12"
            y1="4"
            x2="28"
            y2="20"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#ea580c" />
          </linearGradient>
        </defs>

        {/* Golden learner/doer crest */}
        <circle cx="20" cy="8.5" r="3.2" fill={`url(#${gradAmber})`} />
        <path
          d="M11.5 13.5C14.5 13.5 17.5 15.2 20 18C22.5 15.2 25.5 13.5 28.5 13.5C29.4 13.5 30 14.2 30 15.1C30 16.7 26 20.5 20 22.8C14 20.5 10 16.7 10 15.1C10 14.2 10.6 13.5 11.5 13.5Z"
          fill={`url(#${gradAmber})`}
        />

        {/* Emerald open practical book */}
        <path
          d="M4.5 17.5C9.5 17.5 14.8 19.2 19 22.6V34.5C14.6 31.4 9.5 29.8 4.5 29.8V17.5Z"
          fill={`url(#${gradEmerald})`}
        />
        <path
          d="M35.5 17.5C30.5 17.5 25.2 19.2 21 22.6V34.5C25.4 31.4 30.5 29.8 35.5 29.8V17.5Z"
          fill={`url(#${gradEmerald})`}
        />
        <path
          d="M7.5 21C11.2 21.3 14.8 22.5 17.5 24.5"
          stroke="#FFFFFF"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M32.5 21C28.8 21.3 25.2 22.5 22.5 24.5"
          stroke="#FFFFFF"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>

      <span className="flex flex-col leading-none font-[family-name:var(--font-heading)] tracking-tight">
        <span className="text-[16px] font-extrabold text-emerald-900 dark:text-emerald-300">
          USOOL
        </span>
        <span className="text-[13px] font-bold tracking-wider text-emerald-800 dark:text-emerald-400">
          SCHOOL
        </span>
      </span>
    </span>
  );
}
