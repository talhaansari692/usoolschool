import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { BRAND, FOOTER_COLUMNS } from "@/lib/brand";
import { UsoolWordmark } from "@/components/brand/usool-wordmark";
import { PoweredByF2 } from "@/components/brand/powered-by-f2";

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          <div className="space-y-4 lg:col-span-2">
            <UsoolWordmark />
            <p className="max-w-sm text-sm leading-relaxed text-[var(--ink-muted)]">
              Practical, jargon-free financial education built for Indian
              students, salaried professionals, and small business owners.
            </p>
            <div className="pt-1">
              <PoweredByF2 />
            </div>
            <p className="text-xs text-[var(--ink-muted)]">{BRAND.address}</p>
          </div>

          {FOOTER_COLUMNS.map((column) => (
            <div key={column.title} className="space-y-3">
              <h2 className="font-[family-name:var(--font-heading)] text-sm font-semibold text-[var(--ink-primary)]">
                {column.title}
              </h2>
              <ul className="space-y-2.5 text-sm">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-[var(--ink-muted)] transition-colors hover:text-[var(--primary)]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div
          role="note"
          aria-label="Financial education disclaimer"
          className="mt-10 flex items-start gap-3 rounded-xl border border-[var(--warning-border)] bg-[var(--warning-bg)] p-4 text-xs text-[var(--warning)]"
        >
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p className="leading-relaxed">
            <strong className="font-semibold">Educational Disclaimer:</strong>{" "}
            {BRAND.disclaimer} We do not guarantee investment returns or offer
            personalised financial advisory.
          </p>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-[var(--border-subtle)] pt-6 text-xs text-[var(--ink-muted)] sm:flex-row sm:items-center">
          <p>
            © {year} {BRAND.name} · {BRAND.poweredByLabel}{" "}
            <a
              href={BRAND.parentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[var(--ink-primary)] underline-offset-4 hover:underline"
            >
              {BRAND.parentName}
            </a>
            . All rights reserved.
          </p>
          <p>English · हिन्दी (i18n-ready)</p>
        </div>
      </div>
    </footer>
  );
}
