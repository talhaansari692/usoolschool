import type { MetadataRoute } from "next";
import { getServerEnv } from "@/lib/env";
import { getPublishedCourses } from "@/lib/catalog/repository";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getServerEnv().NEXT_PUBLIC_APP_URL;
  const courses = await getPublishedCourses();

  const staticRoutes = [
    "",
    "/courses",
    "/live-classes",
    "/instructors",
    "/pricing",
    "/blog",
    "/about",
    "/faq",
    "/contact",
    "/privacy",
    "/terms",
    "/refund-policy",
    "/login",
  ];

  const entries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "daily" : "weekly",
    priority: route === "" ? 1 : 0.7,
  }));

  for (const course of courses) {
    entries.push({
      url: `${baseUrl}/courses/${course.slug}`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }

  return entries;
}
