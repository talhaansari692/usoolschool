import { ChevronDown } from "lucide-react";

interface FaqItem {
  readonly question: string;
  readonly answer: string;
}

export function FaqAccordion({ items }: { items: readonly FaqItem[] }) {
  return (
    <div className="divide-y divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      {items.map((item, index) => (
        <details
          key={item.question}
          open={index === 0}
          className="group p-5 sm:px-6"
        >
          <summary className="flex w-full cursor-pointer list-none items-center justify-between gap-4 text-left font-[family-name:var(--font-heading)] text-base font-semibold text-[var(--ink-primary)] [&::-webkit-details-marker]:hidden">
            <span>{item.question}</span>
            <ChevronDown
              className="h-5 w-5 shrink-0 text-[var(--ink-muted)] transition-transform duration-200 group-open:rotate-180 group-open:text-[var(--primary)]"
              aria-hidden="true"
            />
          </summary>
          <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
            {item.answer}
          </p>
        </details>
      ))}
    </div>
  );
}
