import type { CatalogCourse } from "@/lib/catalog/courses";

export interface CourseMatchResult {
  course: CatalogCourse;
  score: number;
  reason: string;
}

const SYNONYMS: Record<string, string[]> = {
  ai: ["artificial intelligence", "prompt", "chatgpt", "productivity", "automation", "tech"],
  excel: ["spreadsheet", "sheets", "office", "data", "reporting", "communication"],
  career: ["job", "interview", "workplace", "skills", "office", "email", "communication"],
  study: ["exam", "academic", "college", "school", "memory", "recall", "notes", "student"],
  business: ["startup", "msme", "shop", "gst", "cash flow", "operations", "entrepreneur"],
  finance: ["money", "budget", "loan", "emi", "cibil", "credit", "tax", "itr", "sip", "invest", "insurance"],
  coding: ["tech", "digital", "automation", "ai", "excel"],
};

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2);
}

function containsTerm(haystackTokens: string[], haystackRaw: string, term: string): boolean {
  if (term.length <= 3) {
    return haystackTokens.includes(term);
  }
  return haystackTokens.includes(term) || haystackRaw.includes(term);
}

/**
 * Matches courses against a free-text learner interest prompt.
 * Modular interface designed so Groq/LLM ranking can plug in cleanly later.
 */
export function matchCoursesByInterest(
  rawQuery: string,
  courses: CatalogCourse[],
  options: { categorySlug?: string; limit?: number } = {}
): CourseMatchResult[] {
  const { categorySlug = "all", limit = 3 } = options;
  const trimmed = rawQuery.trim();
  const pool =
    categorySlug && categorySlug !== "all"
      ? courses.filter((c) => c.categorySlug === categorySlug)
      : courses;

  if (!trimmed) {
    return pool.slice(0, limit).map((course) => ({
      course,
      score: 1,
      reason: `Popular in ${course.categoryNameEn}`,
    }));
  }

  const baseWords = tokenize(trimmed);
  const synonymWords = new Set<string>();
  for (const word of baseWords) {
    for (const [key, list] of Object.entries(SYNONYMS)) {
      if (word === key || list.includes(word)) {
        synonymWords.add(key);
        for (const item of list) synonymWords.add(item);
      }
    }
  }
  for (const w of baseWords) synonymWords.delete(w);

  const scored: CourseMatchResult[] = pool.map((course) => {
    const titleRaw = course.titleEn.toLowerCase();
    const titleTokens = tokenize(course.titleEn);
    const subtitleRaw = course.subtitleEn.toLowerCase();
    const subtitleTokens = tokenize(course.subtitleEn);
    const catRaw = course.categoryNameEn.toLowerCase();
    const catTokens = tokenize(course.categoryNameEn);
    const descRaw = course.descriptionEn.toLowerCase();
    const descTokens = tokenize(course.descriptionEn);
    const tagTokens = course.tags.map((t) => t.toLowerCase());

    let score = 0;
    const matchedKeywords: string[] = [];

    for (const term of baseWords) {
      if (containsTerm(titleTokens, titleRaw, term)) {
        score += 10;
        matchedKeywords.push(term);
      } else if (tagTokens.some((t) => containsTerm([t], t, term))) {
        score += 8;
        matchedKeywords.push(term);
      } else if (containsTerm(catTokens, catRaw, term)) {
        score += 6;
      } else if (containsTerm(subtitleTokens, subtitleRaw, term)) {
        score += 5;
        matchedKeywords.push(term);
      } else if (containsTerm(descTokens, descRaw, term)) {
        score += 2;
      }
    }

    for (const syn of synonymWords) {
      if (containsTerm(titleTokens, titleRaw, syn)) {
        score += 3;
      } else if (tagTokens.some((t) => containsTerm([t], t, syn))) {
        score += 2;
      }
    }

    const reason =
      matchedKeywords.length > 0
        ? `Matches your interest in "${matchedKeywords[0]}"`
        : `Relevant in ${course.categoryNameEn}`;

    return { course, score, reason };
  });

  scored.sort((a, b) => b.score - a.score);

  const positive = scored.filter((item) => item.score > 0);
  if (positive.length > 0) {
    return positive.slice(0, limit);
  }

  return pool.slice(0, limit).map((course) => ({
    course,
    score: 0,
    reason: `Recommended starter in ${course.categoryNameEn}`,
  }));
}
