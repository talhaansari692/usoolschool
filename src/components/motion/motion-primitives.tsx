"use client";

import type { ReactNode } from "react";
import { useEffect, useState, useRef } from "react";

// Lazy-load framer-motion only on client to avoid SSR dispatcher issues
// with React 19 on certain Node.js versions (e.g. Amplify default Node 20)

export function MotionProvider({ children }: { children: ReactNode }) {
  const [MotionConfig, setMotionConfig] = useState<React.ComponentType<{ reducedMotion: string; children: ReactNode }> | null>(null);

  useEffect(() => {
    import("framer-motion").then((m) => {
      setMotionConfig(() => m.MotionConfig as unknown as React.ComponentType<{ reducedMotion: string; children: ReactNode }>);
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
      className="fixed top-0 right-0 left-0 z-50 h-0.5 origin-left bg-gradient-to-r from-[#1d2ebd] via-[#4c5bf5] to-[#d4af5f]"
      style={{ transform: "scaleX(0)" }}
    />
  );
}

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

    // Stagger support via CSS custom property
    if (delay) el.style.transitionDelay = `${delay}s`;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          el.style.opacity = "1";
          el.style.transform = "translateY(0)";
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [delay]);

  return (
    <div
      ref={ref}
      className={className ? `min-w-0 ${className}` : "min-w-0"}
      style={{
        opacity: 0,
        transform: "translateY(14px)",
        transition: "opacity 0.4s cubic-bezier(0.22,1,0.36,1), transform 0.4s cubic-bezier(0.22,1,0.36,1)",
      }}
    >
      {children}
    </div>
  );
}
