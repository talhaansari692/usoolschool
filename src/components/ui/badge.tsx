import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-[var(--accent-surface)] text-[var(--accent-ink)]",
        primary:
          "border-transparent bg-[var(--primary)] text-[var(--primary-foreground)]",
        success:
          "border-[var(--success-border)] bg-[var(--success-bg)] text-[var(--success)]",
        warning:
          "border-[var(--warning-border)] bg-[var(--warning-bg)] text-[var(--warning)]",
        error:
          "border-[var(--error-border)] bg-[var(--error-bg)] text-[var(--error)]",
        outline:
          "border-[var(--border-subtle)] bg-transparent text-[var(--ink-secondary)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
