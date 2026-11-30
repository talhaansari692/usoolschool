"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

type Scheme = "light" | "dark";

const THEME_CHANGE_EVENT = "usool-theme-change";

function resolveRenderedScheme(): Scheme {
  if (typeof document === "undefined") return "light";
  const meta = document.querySelector('meta[name="color-scheme"]');
  const content = meta?.getAttribute("content");
  if (content === "dark" || document.documentElement.classList.contains("dark")) {
    return "dark";
  }
  return "light";
}

function applyScheme(scheme: Scheme) {
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.setAttribute("content", scheme);
  }
  document.documentElement.classList.toggle("dark", scheme === "dark");
  window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
}

function subscribe(callback: () => void) {
  const handleStorage = (event: StorageEvent) => {
    if (event.key === "color-scheme") {
      applyScheme(event.newValue === "dark" ? "dark" : "light");
    }
    callback();
  };

  window.addEventListener("storage", handleStorage);
  window.addEventListener(THEME_CHANGE_EVENT, callback);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(THEME_CHANGE_EVENT, callback);
  };
}

export function ThemeToggle() {
  const rendered = useSyncExternalStore<Scheme>(
    subscribe,
    resolveRenderedScheme,
    () => "light"
  );

  function handleToggle() {
    const current = resolveRenderedScheme();
    const target: Scheme = current === "dark" ? "light" : "dark";

    try {
      if (target === "light") {
        localStorage.removeItem("color-scheme");
      } else {
        localStorage.setItem("color-scheme", "dark");
      }
    } catch {
      // Ignore storage errors in restricted contexts
    }

    applyScheme(target);
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={handleToggle}
      aria-label={
        rendered === "dark" ? "Switch to light theme" : "Switch to dark theme"
      }
      title={
        rendered === "dark" ? "Switch to light theme" : "Switch to dark theme"
      }
    >
      {rendered === "dark" ? (
        <Sun className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4" aria-hidden="true" />
      )}
    </Button>
  );
}
