export const BRAND = {
  name: "Usool School",
  tagline: "Learn from the Doers.",
  subTagline: "Real People. Real Skills. Real Learning.",
  practicalTagline: "Only Practical Skills, No Theory — Learn More, Understand More.",
  poweredByLabel: "Powered by",
  parentName: "F2 Fintech",
  parentUrl: "https://f2fintech.com",
  supportEmail: "support@usoolschool.in",
  supportPhone: "+91 88106 00135",
  address:
    "Second Floor, Office 201, C-127, AGS Park, C Block, Sector 63, Noida, Uttar Pradesh 201301",
  primaryHex: "#1d2ebd",
  emeraldHex: "#15803d",
  amberHex: "#ea580c",
  navyHex: "#0f1c6b",
  disclaimer:
    "Usool School provides educational content only, not professional advice.",
  disclaimerHi:
    "उसूल स्कूल केवल शैक्षिक सामग्री प्रदान करता है, न कि पेशेवर सलाह।",
  logos: {
    f2Light: "/brand/f2-logo-light.webp",
    f2Dark: "/brand/f2-logo-dark.webp",
    favicon: "/brand/f2-favicon.webp",
  },
} as const;

export const PRIMARY_NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/courses", label: "Explore Skills" },
  { href: "/live-classes", label: "Live Classes" },
  { href: "/become-instructor", label: "Become a Trainer" },
  { href: "/community", label: "Community" },
  { href: "/instructors", label: "Trainers" },
] as const;

export const FOOTER_COLUMNS = [
  {
    title: "Learn & Practice",
    links: [
      { href: "/courses", label: "Explore Skills" },
      { href: "/live-classes", label: "Live Workshops" },
      { href: "/community", label: "Usool Community" },
      { href: "/instructors", label: "Meet the Doers" },
    ],
  },
  {
    title: "Teach & Grow",
    links: [
      { href: "/become-instructor", label: "Become a Trainer" },
      { href: "/about", label: "About Usool School" },
      { href: "/pricing", label: "Pricing & Plans" },
      { href: "/contact", label: "Contact Us" },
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
