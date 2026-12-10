import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";
import { PageHeroHeader } from "@/components/layout/page-hero-header";

export const metadata: Metadata = {
  title: "Refund Policy",
  description: "7-day refund policy for paid courses on Usool School.",
};

export default function RefundPolicyPage() {
  return (
    <div>
      <PageHeroHeader
        tone="linen"
        badge="Refunds"
        title="Refund"
        highlight="Policy."
        maxWidthClass="max-w-3xl"
      />
      <article className="mx-auto max-w-3xl space-y-6 px-4 py-10 text-sm leading-relaxed text-[var(--ink-secondary)] sm:px-6 lg:px-8">
        <p>
          If a paid course does not meet your expectations, you may request a full
          refund within 7 days of purchase, provided less than 25% of the course
          lessons have been completed and no certificate has been issued.
        </p>
        <p>
          Approved refunds are processed back to the original Razorpay payment
          method within 5–7 working days. Write to{" "}
          <strong>{BRAND.supportEmail}</strong> with your order ID.
        </p>
      </article>
    </div>
  );
}
