"use client";

import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";

// Lazy-load framer-motion only on client when needed
export function MotionProvider({ children }: { children: ReactNode }) {
  const [MotionConfig, setMotionConfig] = useState<React.ComponentType<{
    reducedMotion: string;
    children: ReactNode;
  }> | null>(null);

  useEffect(() => {
    import("framer-motion").then((m) => {
      setMotionConfig(
        () =>
          m.MotionConfig as unknown as React.ComponentType<{
            reducedMotion: string;
            children: ReactNode;
          }>
      );
    });
  }, []);

  if (!MotionConfig) {
    return <>{children}</>;
  }

  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

export function ScrollProgressBar() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let rafId: number;
    function update() {
      const scrolled = window.scrollY;
      const total = document.documentElement.scrollHeight - window.innerHeight;
      const progress = total > 0 ? scrolled / total : 0;
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${progress})`;
      }
      rafId = requestAnimationFrame(update);
    }
    rafId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <div
      ref={barRef}
      aria-hidden="true"
      className="fixed top-0 right-0 left-0 z-50 h-0.5 origin-left bg-gradient-to-r from-emerald-700 via-emerald-500 to-orange-500"
      style={{ transform: "scaleX(0)" }}
    />
  );
}

/**
 * GSAP + ScrollTrigger powered scroll reveal block.
 * Dynamically imports GSAP inside useEffect so SSR builds stay clean.
 */
export function RevealBlock({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      el.style.opacity = "1";
      el.style.transform = "translateY(0)";
      return;
    }

    let ctx: { revert: () => void } | null = null;
    let active = true;

    Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([gsapMod, stMod]) => {
        if (!active || !ref.current) return;
        const gsap = gsapMod.default || gsapMod.gsap;
        const ScrollTrigger = stMod.ScrollTrigger;
        gsap.registerPlugin(ScrollTrigger);

        ctx = gsap.context(() => {
          gsap.fromTo(
            ref.current,
            { opacity: 0, y: 24 },
            {
              opacity: 1,
              y: 0,
              duration: 0.65,
              delay,
              ease: "power3.out",
              clearProps: "transform",
              scrollTrigger: {
                trigger: ref.current,
                start: "top 88%",
                once: true,
              },
            }
          );
        }, ref);
      }
    );

    return () => {
      active = false;
      ctx?.revert();
    };
  }, [delay]);

  return (
    <div ref={ref} className={className ? `min-w-0 ${className}` : "min-w-0"}>
      {children}
    </div>
  );
}
