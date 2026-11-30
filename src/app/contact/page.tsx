import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { ContactForm } from "@/components/public/contact-form";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Reach the Usool School and F2 Fintech support team for course help, billing, or DPDP data requests.",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 max-w-2xl space-y-2">
        <Badge>Contact</Badge>
        <h1 className="font-[family-name:var(--font-heading)] text-3xl font-bold tracking-tight text-[var(--ink-primary)]">
          Get in touch with Usool School
        </h1>
        <p className="text-sm text-[var(--ink-muted)] sm:text-base">
          Questions about courses, GST invoices, live sessions, or your account
          data? Send us a message below.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Send a message</CardTitle>
          </CardHeader>
          <CardContent>
            <ContactForm />
          </CardContent>
        </Card>

        <Card className="h-fit lg:col-span-5">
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
  );
}
