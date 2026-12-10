import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";
import { PageHeroHeader } from "@/components/layout/page-hero-header";

export const metadata: Metadata = {
  title: "Privacy Policy (DPDP Act)",
  description:
    "How Usool School collects, uses, exports, and deletes learner data under India's DPDP Act.",
};

export default function PrivacyPage() {
  return (
    <div>
      <PageHeroHeader
        tone="linen"
        badge="DPDP Act Compliance"
        title="Privacy"
        highlight="Policy."
        maxWidthClass="max-w-3xl"
      />
      <article className="mx-auto max-w-3xl space-y-6 px-4 py-10 text-sm leading-relaxed text-[var(--ink-secondary)] sm:px-6 lg:px-8">
        <p>
          Usool School (operated by {BRAND.parentName}) collects only the minimum
          personal information needed to authenticate you via Email OTP, track
          your course progress, issue certificates, and generate GST invoices when
          you purchase a paid course.
        </p>
        <h2 className="font-[family-name:var(--font-heading)] text-lg font-semibold text-[var(--ink-primary)]">
          Your rights under India&apos;s Digital Personal Data Protection (DPDP) Act
        </h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>Request a copy of your learning, profile, and order data.</li>
          <li>Request correction or permanent deletion of your account data.</li>
          <li>Withdraw optional analytics consent at any time.</li>
        </ul>
        <p>
          Contact <strong>{BRAND.supportEmail}</strong> for any privacy or data
          grievance request.
        </p>
      </article>
    </div>
  );
}
