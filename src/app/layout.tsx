import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { BRAND } from "@/lib/brand";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { DpdpConsentBanner } from "@/components/compliance/dpdp-consent-banner";
import {
  MotionProvider,
  ScrollProgressBar,
} from "@/components/motion/motion-primitives";

const poppins = localFont({
  src: [
    { path: "./fonts/poppins-normal-400-latin.woff2", weight: "400", style: "normal" },
    { path: "./fonts/poppins-normal-400-devanagari.woff2", weight: "400", style: "normal" },
    { path: "./fonts/poppins-normal-500-latin.woff2", weight: "500", style: "normal" },
    { path: "./fonts/poppins-normal-500-devanagari.woff2", weight: "500", style: "normal" },
    { path: "./fonts/poppins-normal-600-latin.woff2", weight: "600", style: "normal" },
    { path: "./fonts/poppins-normal-600-devanagari.woff2", weight: "600", style: "normal" },
    { path: "./fonts/poppins-normal-700-latin.woff2", weight: "700", style: "normal" },
    { path: "./fonts/poppins-normal-700-devanagari.woff2", weight: "700", style: "normal" },
    { path: "./fonts/poppins-normal-800-latin.woff2", weight: "800", style: "normal" },
    { path: "./fonts/poppins-normal-800-devanagari.woff2", weight: "800", style: "normal" },
  ],
  variable: "--font-poppins",
  display: "swap",
});

const dmSans = localFont({
  src: [
    { path: "./fonts/dm-sans-normal-100_1000-latin.woff2", weight: "100 1000", style: "normal" },
    { path: "./fonts/dm-sans-normal-100_1000-latin-ext.woff2", weight: "100 1000", style: "normal" },
  ],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${BRAND.name} | Practical Financial Education for India`,
    template: `%s | ${BRAND.name}`,
  },
  description:
    "Learn budgeting, saving, credit scores, loans, taxes, insurance, and MSME finance in plain language. Powered by F2 Fintech.",
  applicationName: BRAND.name,
  icons: {
    icon: [{ url: BRAND.logos.favicon, type: "image/webp" }],
    apple: [{ url: BRAND.logos.favicon, type: "image/webp" }],
  },
  openGraph: {
    title: `${BRAND.name} | Practical Financial Education for India`,
    description:
      "Plain-language courses and live classes on money basics, CIBIL credit scores, loans, taxes, and MSME finance. Powered by F2 Fintech.",
    type: "website",
    locale: "en_IN",
    siteName: BRAND.name,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: BRAND.primaryHex },
    { media: "(prefers-color-scheme: dark)", color: BRAND.navyHex },
  ],
  width: "device-width",
  initialScale: 1,
};

const themeInitScript = `
(function(){
  try {
    var stored = localStorage.getItem("color-scheme");
    var scheme = stored === "dark" ? "dark" : "light";
    var meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.setAttribute("content", scheme);
    document.documentElement.classList.toggle("dark", scheme === "dark");
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${poppins.variable} ${dmSans.variable}`}
    >
      <head>
        <meta name="color-scheme" content="light" />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-dvh flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
        <MotionProvider>
          <ScrollProgressBar />
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[var(--primary)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
          >
            Skip to main content
          </a>
          <SiteHeader />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <SiteFooter />
          <DpdpConsentBanner />
        </MotionProvider>
      </body>
    </html>
  );
}
