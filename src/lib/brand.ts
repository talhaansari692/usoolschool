export const BRAND = {
  name: "Usool School",
  tagline: "Practical financial principles for everyday India.",
  poweredByLabel: "Powered by",
  parentName: "F2 Fintech",
  parentUrl: "https://f2fintech.com",
  supportEmail: "support@usoolschool.in",
  supportPhone: "+91 88106 00135",
  address: "A-25, M-1 Arv Park, A-Block, Sector 63, Noida, UP 201301",
  primaryHex: "#1d2ebd",
  navyHex: "#0f1c6b",
  disclaimer:
    "Usool School provides financial education only, not investment, tax or legal advice.",
  disclaimerHi:
    "उसूल स्कूल केवल वित्तीय शिक्षा प्रदान करता है, निवेश, कर या कानूनी सलाह नहीं।",
  logos: {
    f2Light: "/brand/f2-logo-light.webp",
    f2Dark: "/brand/f2-logo-dark.webp",
    favicon: "/brand/f2-favicon.webp",
  },
} as const;

export const PRIMARY_NAV_LINKS = [
  { href: "/courses", label: "Courses" },
  { href: "/live-classes", label: "Live Classes" },
  { href: "/instructors", label: "Instructors" },
  { href: "/pricing", label: "Pricing" },
  { href: "/blog", label: "Articles" },
  { href: "/about", label: "About" },
] as const;

export const FOOTER_COLUMNS = [
  {
    title: "Learn",
    links: [
      { href: "/courses", label: "All Courses" },
      { href: "/live-classes", label: "Live Classes" },
      { href: "/instructors", label: "Instructors" },
      { href: "/blog", label: "Articles" },
    ],
  },
  {
    title: "Platform",
    links: [
      { href: "/about", label: "About Usool School" },
      { href: "/pricing", label: "Pricing & Plans" },
      { href: "/faq", label: "FAQ" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Trust & Compliance",
    links: [
      { href: "/privacy", label: "Privacy Policy (DPDP)" },
      { href: "/terms", label: "Terms of Use" },
      { href: "/refund-policy", label: "Refund Policy" },
      { href: "/verify", label: "Verify Certificate" },
    ],
  },
] as const;
