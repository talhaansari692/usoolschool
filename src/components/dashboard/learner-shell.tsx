"use client";

import * as Dialog from "@radix-ui/react-dialog";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award, BookOpen, CalendarDays, ChevronRight, Compass, GraduationCap,
  LayoutDashboard, LifeBuoy, Menu, MessagesSquare, ShieldCheck, UserRound, X,
} from "lucide-react";
import { UsoolWordmark } from "@/components/brand/usool-wordmark";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";
import type { UserRole } from "@/lib/db/models/user";
import { cn } from "@/lib/utils";

const learning = [
  { href: "/dashboard", label: "Overview", Icon: LayoutDashboard },
  { href: "/dashboard/courses", label: "My Courses", Icon: BookOpen },
  { href: "/dashboard/live-classes", label: "Live Classes", Icon: CalendarDays },
  { href: "/dashboard/certificates", label: "Certificates", Icon: Award },
  { href: "/dashboard/profile", label: "Profile", Icon: UserRound },
];

const explore = [
  { href: "/courses", label: "Browse Courses", Icon: Compass },
  { href: "/community", label: "Community", Icon: MessagesSquare },
];

function isCurrentSection(href: string, pathname: string) {
  return pathname === href || (href !== "/dashboard" && href.startsWith("/dashboard/") && pathname.startsWith(`${href}/`));
}

export function LearnerShell({
  children,
  name,
  email,
  role,
}: {
  children: React.ReactNode;
  name?: string;
  email: string;
  role: UserRole;
}) {
  const pathname = usePathname();
  const displayName = name?.trim() || "Learner";
  const accountLinks = [
    { href: "/dashboard/support", label: "Support", Icon: LifeBuoy },
    ...(role !== "LEARNER"
      ? [{ href: "/instructor", label: "Instructor workspace", Icon: GraduationCap }]
      : []),
    ...(role === "ADMIN"
      ? [{ href: "/admin", label: "Admin console", Icon: ShieldCheck }]
      : []),
  ];
  const currentPage = [...learning, ...accountLinks].find((link) => isCurrentSection(link.href, pathname));

  function renderNavigation(inDrawer: boolean) {
    function renderLink({ href, label, Icon }: (typeof learning)[number]) {
      const active = isCurrentSection(href, pathname);
      const link = (
        <Link
          href={href}
          aria-current={active ? (href === pathname ? "page" : "location") : undefined}
          className={cn(
            "flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium",
            active
              ? "dashboard-nav-active bg-accent-surface font-semibold text-accent-ink"
              : "text-ink-secondary hover:bg-surface-muted hover:text-ink"
          )}
        >
          <Icon className="size-4 shrink-0" aria-hidden="true" />
          {label}
        </Link>
      );

      return <li key={href}>{inDrawer ? <Dialog.Close asChild>{link}</Dialog.Close> : link}</li>;
    }

    return (
      <nav aria-label="Learner navigation" className="flex flex-1 flex-col gap-6 p-4">
        <div>
          <p className="mb-2 px-3 text-xs font-semibold text-ink-muted">Learning</p>
          <ul className="space-y-1">{learning.map(renderLink)}</ul>
        </div>
        <div>
          <p className="mb-2 px-3 text-xs font-semibold text-ink-muted">Explore</p>
          <ul className="space-y-1">{explore.map(renderLink)}</ul>
        </div>
        <ul className="mt-auto space-y-1 border-t border-border-subtle pt-3">
          {accountLinks.map(renderLink)}
        </ul>
      </nav>
    );
  }

  function renderAccount(inDrawer: boolean) {
    const account = (
      <Link
        href="/dashboard/profile"
        className="flex min-w-0 items-center gap-3 rounded-lg px-2 py-2 text-ink hover:bg-surface-muted"
      >
        <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-accent-surface font-semibold text-accent-ink">
          {displayName.charAt(0).toUpperCase()}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold">{displayName}</span>
          <span className="block truncate text-xs text-ink-muted">{email}</span>
        </span>
        <ChevronRight className="size-4 shrink-0 text-ink-muted" aria-hidden="true" />
      </Link>
    );

    return (
      <div className="border-t border-border-subtle p-3">
        {inDrawer ? <Dialog.Close asChild>{account}</Dialog.Close> : account}
      </div>
    );
  }

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="dashboard-sidebar sticky top-0 hidden max-h-dvh self-start overflow-y-auto border-r border-border-subtle lg:flex lg:min-h-dvh lg:flex-col">
        <div className="flex min-h-16 items-center border-b border-border-subtle px-6">
          <Link href="/" aria-label="Usool School home"><UsoolWordmark compact /></Link>
        </div>
        {renderNavigation(false)}
        {renderAccount(false)}
      </aside>

      <div className="min-w-0">
        <header className="flex min-h-16 items-center justify-between gap-3 border-b border-border-subtle bg-surface px-4 sm:px-7 xl:px-10">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="lg:hidden">
              <Dialog.Root>
                <Dialog.Trigger asChild>
                  <Button variant="outline" size="icon" aria-label="Open learner menu">
                    <Menu className="size-5" aria-hidden="true" />
                  </Button>
                </Dialog.Trigger>
                <Dialog.Portal>
                  <Dialog.Overlay className="fixed inset-0 z-40 bg-black/50" />
                  <Dialog.Content
                    aria-describedby={undefined}
                    className="dashboard-sidebar fixed inset-y-0 left-0 z-50 flex w-full max-w-xs flex-col overflow-y-auto border-r border-border-subtle pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] shadow-xl"
                  >
                    <div className="flex min-h-16 items-center justify-between border-b border-border-subtle px-5">
                      <Dialog.Title className="sr-only">Learner menu</Dialog.Title>
                      <Dialog.Close asChild>
                        <Link href="/" aria-label="Usool School home"><UsoolWordmark compact /></Link>
                      </Dialog.Close>
                      <Dialog.Close asChild>
                        <Button variant="ghost" size="icon" aria-label="Close learner menu">
                          <X className="size-5" aria-hidden="true" />
                        </Button>
                      </Dialog.Close>
                    </div>
                    {renderNavigation(true)}
                    {renderAccount(true)}
                  </Dialog.Content>
                </Dialog.Portal>
              </Dialog.Root>
            </div>
            <span className="hidden text-sm text-ink-muted sm:inline">Dashboard</span>
            <ChevronRight className="hidden size-3.5 text-ink-muted sm:block" aria-hidden="true" />
            <span className="truncate text-sm font-semibold text-ink">{currentPage?.label ?? "Dashboard"}</span>
          </div>
          <ThemeToggle />
        </header>
        <main id="main-content" tabIndex={-1} className="mx-auto max-w-7xl px-4 pt-6 pb-10 sm:px-7 sm:pt-8 xl:px-10">
          {children}
        </main>
      </div>
    </div>
  );
}
