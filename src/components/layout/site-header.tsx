"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import { LayoutDashboard, Menu, ShieldCheck, X } from "lucide-react";
import { PRIMARY_NAV_LINKS } from "@/lib/brand";
import { UsoolWordmark } from "@/components/brand/usool-wordmark";
import { LogoutButton } from "@/components/dashboard/logout-button";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";

export interface HeaderUserSummary {
  id: string;
  email: string;
  name?: string;
  role: "LEARNER" | "INSTRUCTOR" | "ADMIN";
}

export function SiteHeader({
  initialUser = null,
}: {
  initialUser?: HeaderUserSummary | null;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<HeaderUserSummary | null>(initialUser);
  const pathname = usePathname();

  useEffect(() => {
    let active = true;

    function loadUser() {
      fetch("/api/auth/me", { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .then(
          (
            data: {
              authenticated?: boolean;
              user?: HeaderUserSummary | null;
            } | null
          ) => {
            if (!active || !data) return;
            setUser(data.authenticated && data.user ? data.user : null);
          }
        )
        .catch(() => {
          // Safe no-op in offline / unit test environments
        });
    }

    loadUser();
    window.addEventListener("usool-auth-changed", loadUser);
    return () => {
      active = false;
      window.removeEventListener("usool-auth-changed", loadUser);
    };
  }, [pathname]);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center">
          <Link
            href="/"
            className="rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
          >
            <UsoolWordmark />
          </Link>
        </div>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {PRIMARY_NAV_LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={
                  active
                    ? "whitespace-nowrap rounded-full bg-emerald-800 px-3.5 py-1.5 text-sm font-semibold text-white transition-colors"
                    : "whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium text-[var(--ink-secondary)] transition-colors hover:bg-emerald-50 hover:text-emerald-900 dark:hover:bg-emerald-950/50 dark:hover:text-emerald-200"
                }
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />

          <div className="hidden items-center gap-2 sm:flex">
            {user ? (
              <>
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/dashboard">
                    <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                    Dashboard
                  </Link>
                </Button>
                {user.role === "INSTRUCTOR" && (
                  <Button variant="secondary" size="sm" asChild>
                    <Link href="/instructor">Trainer Studio</Link>
                  </Button>
                )}
                {user.role === "ADMIN" && (
                  <Button variant="secondary" size="sm" asChild>
                    <Link href="/admin">
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                      Admin
                    </Link>
                  </Button>
                )}
                <LogoutButton onLoggedOut={() => setUser(null)} />
              </>
            ) : (
              <>
                <Button variant="outline" size="sm" className="rounded-full" asChild>
                  <Link href="/login">Sign in</Link>
                </Button>
                <Button
                  size="sm"
                  className="rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-xs hover:from-amber-600 hover:to-orange-600"
                  asChild
                >
                  <Link href="/courses">Explore skills</Link>
                </Button>
              </>
            )}
          </div>

          <Dialog.Root open={mobileOpen} onOpenChange={setMobileOpen}>
            <Dialog.Trigger asChild>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="lg:hidden"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </Button>
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs" />
              <Dialog.Content className="fixed inset-y-0 right-0 z-50 flex w-full max-w-xs flex-col justify-between border-l border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-xl">
                <div>
                  <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
                    <Dialog.Title className="sr-only">
                      Navigation menu
                    </Dialog.Title>
                    <UsoolWordmark compact />
                    <Dialog.Close asChild>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label="Close navigation menu"
                      >
                        <X className="h-5 w-5" aria-hidden="true" />
                      </Button>
                    </Dialog.Close>
                  </div>

                  <nav
                    aria-label="Mobile navigation"
                    className="mt-6 flex flex-col gap-1"
                  >
                    {PRIMARY_NAV_LINKS.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className="rounded-lg px-3 py-2.5 text-base font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-surface-muted)]"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </nav>

                  <div className="mt-6 flex flex-col gap-2">
                    {user ? (
                      <>
                        <Button variant="outline" asChild>
                          <Link
                            href="/dashboard"
                            onClick={() => setMobileOpen(false)}
                          >
                            Dashboard
                          </Link>
                        </Button>
                        {user.role === "ADMIN" && (
                          <Button variant="secondary" asChild>
                            <Link
                              href="/admin"
                              onClick={() => setMobileOpen(false)}
                            >
                              Admin console
                            </Link>
                          </Button>
                        )}
                        <div onClick={() => setMobileOpen(false)}>
                          <LogoutButton onLoggedOut={() => setUser(null)} />
                        </div>
                      </>
                    ) : (
                      <>
                        <Button variant="outline" asChild>
                          <Link
                            href="/login"
                            onClick={() => setMobileOpen(false)}
                          >
                            Sign in
                          </Link>
                        </Button>
                        <Button asChild>
                          <Link
                            href="/courses"
                            onClick={() => setMobileOpen(false)}
                          >
                            Explore courses
                          </Link>
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </div>
    </header>
  );
}
