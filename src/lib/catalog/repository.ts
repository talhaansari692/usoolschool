import { connectToDatabase, isDatabaseConfigured } from "@/lib/db/mongoose";
import { CategoryModel, type ICategory } from "@/lib/db/models/category";
import { CourseModel, type CourseLevel, type CourseStatus, type ICourse } from "@/lib/db/models/course";
import { InstructorModel, type IInstructor } from "@/lib/db/models/instructor";
import {
  CertificateModel,
  EnrollmentModel,
  LiveClassModel,
} from "@/lib/db/models/engagement";
import {
  SEED_CATEGORIES,
  SEED_COURSES,
  SEED_INSTRUCTORS,
  type CatalogCategory,
  type CatalogCourse,
  type CatalogInstructor,
  type CatalogLiveClass,
} from "@/lib/catalog/courses";

export interface CourseQueryOptions {
  q?: string;
  category?: string;
  level?: CourseLevel | "ALL";
  price?: "ALL" | "FREE" | "PAID";
  sort?: "popular" | "price-asc" | "price-desc" | "duration";
}

export interface AdminCourseRecord extends CatalogCourse {
  status: CourseStatus;
  createdByUserId?: string;
  reviewNotes?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  updatedAt?: string;
}

export interface EnrollmentSummary {
  courseSlug: string;
  progressPercent: number;
  completedLessonSlugs: string[];
  lastWatchedLessonSlug?: string;
  lastAccessedAt?: string;
  enrolledAt: string;
  completedAt?: string;
}

export interface CertificateRecord {
  certificateId: string;
  userName: string;
  userEmail: string;
  courseSlug: string;
  courseTitle: string;
  categoryName: string;
  issuedAt: string;
}

function mapCategoryDoc(d: ICategory): CatalogCategory {
  return {
    slug: d.slug,
    nameEn: d.nameEn,
    nameHi: d.nameHi ?? undefined,
    type: d.type,
    typeLabel: d.typeLabel ?? undefined,
    description: d.description,
    iconName: d.iconName,
    order: d.order,
    isActive: d.isActive,
  };
}

function mapCourseDoc(d: ICourse): AdminCourseRecord {
  return {
    slug: d.slug,
    titleEn: d.titleEn,
    titleHi: d.titleHi ?? d.titleEn,
    subtitleEn: d.subtitleEn,
    descriptionEn: d.descriptionEn,
    categorySlug: d.categorySlug,
    categoryNameEn: d.categoryNameEn,
    tags: d.tags,
    level: d.level,
    language: d.language,
    pricePaise: d.pricePaise,
    isFree: d.isFree,
    instructorName: d.instructorName,
    instructorRole: d.instructorRole,
    instructorBio: d.instructorBio,
    thumbnailAlt: d.thumbnailAlt,
    outcomes: d.outcomes,
    totalDurationMin: d.totalDurationMin,
    modules: (d.modules ?? []).map((m) => ({
      titleEn: m.titleEn,
      titleHi: m.titleHi,
      order: m.order,
      unlockAfterDays: m.unlockAfterDays,
      lessons: (m.lessons ?? []).map((l) => ({
        slug: l.slug,
        titleEn: l.titleEn,
        titleHi: l.titleHi,
        type: l.type,
        order: l.order,
        durationMin: l.durationMin,
        isFreePreview: l.isFreePreview,
        summaryEn: l.summaryEn,
        videoUrl: l.videoUrl,
        articleBody: l.articleBody,
      })),
    })),
    status: d.status,
    createdByUserId: d.createdByUserId ? String(d.createdByUserId) : undefined,
    reviewNotes: d.reviewNotes ?? undefined,
    reviewedBy: d.reviewedBy ?? undefined,
    reviewedAt: d.reviewedAt ? new Date(d.reviewedAt).toISOString() : undefined,
    updatedAt: d.updatedAt ? new Date(d.updatedAt).toISOString() : undefined,
  };
}

function filterAndSortCourses(
  courses: CatalogCourse[],
  options: CourseQueryOptions
): CatalogCourse[] {
  let result = [...courses];

  if (options.q && options.q.trim().length > 0) {
    const term = options.q.trim().toLowerCase();
    result = result.filter(
      (c) =>
        c.titleEn.toLowerCase().includes(term) ||
        c.subtitleEn.toLowerCase().includes(term) ||
        c.descriptionEn.toLowerCase().includes(term) ||
        c.categoryNameEn.toLowerCase().includes(term) ||
        c.tags.some((t) => t.toLowerCase().includes(term))
    );
  }

  if (options.category && options.category !== "all") {
    result = result.filter((c) => c.categorySlug === options.category);
  }

  if (options.level && options.level !== "ALL") {
    result = result.filter((c) => c.level === options.level);
  }

  if (options.price === "FREE") {
    result = result.filter((c) => c.isFree || c.pricePaise === 0);
  } else if (options.price === "PAID") {
    result = result.filter((c) => !c.isFree && c.pricePaise > 0);
  }

  switch (options.sort) {
    case "price-asc":
      result.sort((a, b) => a.pricePaise - b.pricePaise);
      break;
    case "price-desc":
      result.sort((a, b) => b.pricePaise - a.pricePaise);
      break;
    case "duration":
      result.sort((a, b) => b.totalDurationMin - a.totalDurationMin);
      break;
    default:
      break;
  }

  return result;
}

export async function getActiveCategories(): Promise<CatalogCategory[]> {
  if (isDatabaseConfigured()) {
    try {
      await connectToDatabase();
      const docs = await CategoryModel.find({ isActive: true })
        .sort({ order: 1, createdAt: 1 })
        .lean<ICategory[]>();

      if (docs.length > 0) {
        return docs.map(mapCategoryDoc);
      }
    } catch {
      // Graceful fallback to seeded categories
    }
  }
  return SEED_CATEGORIES.filter((c) => c.isActive);
}

export async function getAllCategoriesForAdmin(): Promise<CatalogCategory[]> {
  if (isDatabaseConfigured()) {
    try {
      await connectToDatabase();
      const docs = await CategoryModel.find({})
        .sort({ order: 1, createdAt: 1 })
        .lean<ICategory[]>();

      if (docs.length > 0) {
        return docs.map(mapCategoryDoc);
      }
    } catch {
      // Graceful fallback
    }
  }
  return SEED_CATEGORIES;
}

export async function getPublishedCourses(
  options: CourseQueryOptions = {}
): Promise<CatalogCourse[]> {
  if (isDatabaseConfigured()) {
    try {
      await connectToDatabase();
      const docs = await CourseModel.find({ status: "PUBLISHED" })
        .sort({ createdAt: 1 })
        .lean<ICourse[]>();

      if (docs.length > 0) {
        const mapped = docs.map(mapCourseDoc);
        return filterAndSortCourses(mapped, options);
      }
    } catch {
      // Fall back gracefully when local MongoDB is not running yet
    }
  }

  return filterAndSortCourses(SEED_COURSES, options);
}

export async function getAllCoursesForAdmin(
  createdByUserId?: string
): Promise<AdminCourseRecord[]> {
  if (isDatabaseConfigured()) {
    try {
      await connectToDatabase();
      const filter = createdByUserId ? { createdByUserId } : {};
      const docs = await CourseModel.find(filter)
        .sort({ updatedAt: -1, createdAt: -1 })
        .lean<ICourse[]>();

      if (docs.length > 0 || createdByUserId) {
        return docs.map(mapCourseDoc);
      }
    } catch {
      // Graceful fallback
    }
  }
  if (createdByUserId) {
    return [];
  }
  return SEED_COURSES.map((course) => ({
    ...course,
    status: "PUBLISHED" as const,
  }));
}

export async function getCourseBySlug(
  slug: string
): Promise<CatalogCourse | null> {
  const courses = await getPublishedCourses();
  return courses.find((c) => c.slug === slug) ?? null;
}

export async function getActiveInstructors(): Promise<CatalogInstructor[]> {
  if (isDatabaseConfigured()) {
    try {
      await connectToDatabase();
      const docs = await InstructorModel.find({
        isActive: true,
        $or: [
          { approvalStatus: "APPROVED" },
          { approvalStatus: { $exists: false } },
        ],
      })
        .sort({ order: 1, createdAt: 1 })
        .lean<IInstructor[]>();

      if (docs.length > 0) {
        return docs.map((d) => {
          const fallbackPhoto =
            SEED_INSTRUCTORS.find((s) => s.slug === d.slug)?.photoUrl ?? "";
          return {
            slug: d.slug,
            name: d.name,
            role: d.role,
            city: d.city,
            specialty: d.specialty,
            categorySlug: d.categorySlug,
            bio: d.bio,
            photoUrl: d.photoUrl || fallbackPhoto,
            coursesCount: d.coursesCount,
            rating: d.rating,
            order: d.order,
            isActive: d.isActive,
          };
        });
      }
    } catch {
      // Graceful fallback to seeded instructors
    }
  }
  return SEED_INSTRUCTORS.filter((i) => i.isActive);
}

export async function getUpcomingLiveClasses(): Promise<CatalogLiveClass[]> {
  if (isDatabaseConfigured()) {
    try {
      await connectToDatabase();
      const docs = await LiveClassModel.find({ status: "SCHEDULED", startsAt: { $gt: new Date() } })
        .select("-registrations -meetingUrl -createdByUserId")
        .sort({ startsAt: 1 })
        .lean();

      return docs.map((d) => ({
          slug: d.slug,
          titleEn: d.titleEn,
          description: d.description,
          hostName: d.hostName,
          hostRole: d.hostRole,
          startsAtIso: new Date(d.startsAt).toISOString(),
          durationMin: d.durationMin,
          capacity: d.capacity,
          isFree: d.isFree,
          pricePaise: d.pricePaise,
          topicTag: d.topicTag,
      }));
    } catch {
      return [];
    }
  }

  return [];
}

export async function getUserEnrollments(
  userId: string
): Promise<EnrollmentSummary[]> {
  if (!isDatabaseConfigured()) return [];
  try {
    await connectToDatabase();
    const docs = await EnrollmentModel.find({ userId })
      .sort({ updatedAt: -1 })
      .lean();
    return docs.map((d) => ({
      courseSlug: d.courseSlug,
      progressPercent: d.progressPercent,
      completedLessonSlugs: d.completedLessonSlugs ?? [],
      lastWatchedLessonSlug: d.lastWatchedLessonSlug ?? undefined,
      lastAccessedAt: d.lastAccessedAt
        ? new Date(d.lastAccessedAt).toISOString()
        : undefined,
      enrolledAt: new Date(d.enrolledAt).toISOString(),
      completedAt: d.completedAt
        ? new Date(d.completedAt).toISOString()
        : undefined,
    }));
  } catch {
    return [];
  }
}

export async function getUserEnrollmentForCourse(
  userId: string,
  courseSlug: string
): Promise<EnrollmentSummary | null> {
  if (!isDatabaseConfigured()) return null;
  try {
    await connectToDatabase();
    const doc = await EnrollmentModel.findOne({ userId, courseSlug }).lean();
    if (!doc) return null;
    return {
      courseSlug: doc.courseSlug,
      progressPercent: doc.progressPercent,
      completedLessonSlugs: doc.completedLessonSlugs ?? [],
      enrolledAt: new Date(doc.enrolledAt).toISOString(),
      completedAt: doc.completedAt
        ? new Date(doc.completedAt).toISOString()
        : undefined,
    };
  } catch {
    return null;
  }
}

export async function getUserCertificates(
  userId: string
): Promise<CertificateRecord[]> {
  if (!isDatabaseConfigured()) return [];
  try {
    await connectToDatabase();
    const docs = await CertificateModel.find({ userId })
      .sort({ issuedAt: -1 })
      .lean();
    return docs.map((d) => ({
      certificateId: d.certificateId,
      userName: d.userName,
      userEmail: d.userEmail,
      courseSlug: d.courseSlug,
      courseTitle: d.courseTitle,
      categoryName: d.categoryName,
      issuedAt: new Date(d.issuedAt).toISOString(),
    }));
  } catch {
    return [];
  }
}

export async function getCertificateById(
  certificateId: string,
  holderId?: string
): Promise<CertificateRecord | null> {
  if (!isDatabaseConfigured()) return null;
  try {
    await connectToDatabase();
    const doc = await CertificateModel.findOne({
      certificateId,
      ...(holderId === undefined ? {} : { userId: holderId }),
    }).lean();
    if (!doc) return null;
    return {
      certificateId: doc.certificateId,
      userName: doc.userName,
      userEmail: doc.userEmail,
      courseSlug: doc.courseSlug,
      courseTitle: doc.courseTitle,
      categoryName: doc.categoryName,
      issuedAt: new Date(doc.issuedAt).toISOString(),
    };
  } catch {
    return null;
  }
}

export function recommendCoursesForProfile(
  goals: string[],
  literacyLevel?: CourseLevel,
  catalog = SEED_COURSES
): CatalogCourse[] {
  const goalMap: Record<string, string[]> = {
    "career-skills": ["workplace-communication-and-excel"],
    "ai-productivity": ["ai-productivity-for-students-and-teams"],
    "study-systems": ["concept-clarity-study-systems"],
    "build-budget": ["money-basics-indian-households"],
    "improve-credit": ["understanding-credit-score-and-loans"],
    "start-investing": ["investing-101-sips-ppf-and-goals"],
    "plan-taxes": ["tax-planning-for-salaried-people"],
    "msme-cashflow": ["business-finance-for-msmes"],
    "protect-family": ["insurance-made-simple"],
  };

  const matchedSlugs = new Set<string>();
  for (const goal of goals) {
    for (const slug of goalMap[goal] ?? []) {
      matchedSlugs.add(slug);
    }
  }

  const picked = catalog.filter((c) => matchedSlugs.has(c.slug));
  if (picked.length >= 3) {
    return picked.slice(0, 3);
  }

  const levelMatches = catalog.filter(
    (c) =>
      !matchedSlugs.has(c.slug) &&
      (!literacyLevel || c.level === literacyLevel)
  );
  const remainder = catalog.filter(
    (c) => !matchedSlugs.has(c.slug) && !levelMatches.includes(c)
  );

  return [...picked, ...levelMatches, ...remainder].slice(0, 3);
}
