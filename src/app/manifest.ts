import type { MetadataRoute } from "next";
import { BRAND } from "@/lib/brand";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${BRAND.name} — Financial Education for India`,
    short_name: BRAND.name,
    description: BRAND.tagline,
    start_url: "/",
    display: "standalone",
    background_color: BRAND.navyHex,
    theme_color: BRAND.primaryHex,
    lang: "en-IN",
    categories: ["education", "finance"],
    icons: [
      {
        src: BRAND.logos.favicon,
        sizes: "192x192",
        type: "image/webp",
        purpose: "any",
      },
      {
        src: BRAND.logos.favicon,
        sizes: "512x512",
        type: "image/webp",
        purpose: "maskable",
      },
    ],
  };
}
