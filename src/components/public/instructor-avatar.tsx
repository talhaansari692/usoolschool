"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

interface InstructorAvatarProps {
  name: string;
  photoUrl?: string;
  size?: "md" | "lg";
  className?: string;
}

/** Circular instructor portrait with automatic fallback to name initials if photo URL fails. */
export function InstructorAvatar({
  name,
  photoUrl,
  size = "md",
  className,
}: InstructorAvatarProps) {
  const [failed, setFailed] = useState(false);

  const initials = name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const dimensions =
    size === "lg" ? "h-12 w-12 text-sm" : "h-11 w-11 text-sm";

  if (!photoUrl || failed) {
    return (
      <span
        className={cn(
          "inline-flex shrink-0 items-center justify-center rounded-full bg-[var(--primary)] font-bold text-white",
          dimensions,
          className
        )}
        aria-hidden="true"
      >
        {initials}
      </span>
    );
  }

  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={photoUrl}
      alt={name}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={cn(
        "shrink-0 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] object-cover",
        dimensions,
        className
      )}
    />
  );
}
