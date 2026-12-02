import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getPublishedCourses } from "@/lib/catalog/repository";
import { matchCoursesByInterest } from "@/lib/ai/course-matcher";
import { jsonError } from "@/lib/security/http";

const recommendSchema = z.object({
  query: z.string().trim().max(200).default(""),
  categorySlug: z.string().trim().max(80).default("all"),
  limit: z.coerce.number().int().min(1).max(6).default(3),
});

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }

  const parsed = recommendSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("Invalid interest search payload.", 400);
  }

  const courses = await getPublishedCourses();
  const matches = matchCoursesByInterest(parsed.data.query, courses, {
    categorySlug: parsed.data.categorySlug,
    limit: parsed.data.limit,
  });

  return NextResponse.json({
    ok: true,
    provider: "local-matcher",
    recommendations: matches.map((m) => ({
      slug: m.course.slug,
      titleEn: m.course.titleEn,
      subtitleEn: m.course.subtitleEn,
      categoryNameEn: m.course.categoryNameEn,
      categorySlug: m.course.categorySlug,
      isFree: m.course.isFree,
      pricePaise: m.course.pricePaise,
      totalDurationMin: m.course.totalDurationMin,
      reason: m.reason,
    })),
  });
}
