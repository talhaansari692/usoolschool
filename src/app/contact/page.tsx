import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { PageHeroHeader } from "@/components/layout/page-hero-header";
import { ContactForm } from "@/components/public/contact-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Reach the Usool School and F2 Fintech support team for course help, billing, or DPDP data requests.",
};

export default function ContactPage() {
  return (
    <div>
      <PageHeroHeader
        tone="coral"
        badge="Contact"
        title="Get in touch with"
        highlight="Usool School."
        description="Questions about courses, GST invoices, live sessions, or your account data? Send us a message below."
        maxWidthClass="max-w-6xl"
      />

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          <Card className="glass-bento lg:col-span-7">
            <CardHeader>
              <CardTitle>Send a message</CardTitle>
            </CardHeader>
            <CardContent>
              <ContactForm />
            </CardContent>
          </Card>

          <Card className="glass-bento h-fit lg:col-span-5">
            <CardHeader>
              <CardTitle>Support details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-[var(--ink-secondary)]">
              <p className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" aria-hidden="true" />
                <span>{BRAND.supportEmail}</span>
              </p>
              <p className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" aria-hidden="true" />
                <span>{BRAND.supportPhone} (Mon–Sat, 9:30 AM – 6:30 PM IST)</span>
              </p>
              <p className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" aria-hidden="true" />
                <span>{BRAND.address}</span>
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
