import { afterEach, describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { parseVideoUrl } from "@/lib/media/video";
import {
  categoryInputSchema,
  courseInputSchema,
  normalizeModules,
  slugifyText,
} from "@/lib/admin/schemas";
import { SEED_COURSES } from "@/lib/catalog/courses";
import { CoursePlayerClient } from "@/components/public/course-player-client";

const router = vi.hoisted(() => ({ replace: vi.fn(), refresh: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("Multi-Category Admin Schemas & Video Player", () => {
  it("safely parses YouTube, Vimeo, direct MP4, and rejects non-HTTP URLs", () => {
    const yt = parseVideoUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
    expect(yt?.kind).toBe("youtube");
    if (yt?.kind === "youtube") {
      expect(yt.embedUrl).toBe(
        "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ"
      );
    }

    const ytShort = parseVideoUrl("https://youtu.be/abc123XYZ");
    expect(ytShort?.kind).toBe("youtube");

    const vimeo = parseVideoUrl("https://vimeo.com/76979871");
    expect(vimeo?.kind).toBe("vimeo");

    const mp4 = parseVideoUrl("https://cdn.example.com/lesson1.mp4");
    expect(mp4?.kind).toBe("direct");

    expect(parseVideoUrl("javascript:alert(1)")).toBeNull();
    expect(parseVideoUrl("not-a-url")).toBeNull();
  });

  it("validates multi-type category creation and course with multiple video lessons", () => {
    const cat = categoryInputSchema.safeParse({
      nameEn: "AI & Data Science",
      type: "TECHNOLOGY",
      typeLabel: "Tech Bootcamp",
      description: "Hands-on machine learning and Python basics.",
      iconName: "Code",
    });
    expect(cat.success).toBe(true);
    expect(slugifyText("AI & Data Science")).toBe("ai-data-science");

    const crs = courseInputSchema.safeParse({
      titleEn: "Python Foundations",
      subtitleEn: "Write clean Python scripts from scratch.",
      descriptionEn:
        "Step-by-step beginner course covering loops, functions, and files.",
      categorySlug: "ai-data-science",
      priceRupees: 0,
      modules: [
        {
          titleEn: "Module 1",
          order: 1,
          lessons: [
            {
              titleEn: "Intro Video",
              type: "VIDEO",
              durationMin: 12,
              isFreePreview: true,
              summaryEn: "Getting started.",
              videoUrl: "https://cdn.example.com/intro.mp4",
            },
            {
              titleEn: "Variables Video",
              type: "VIDEO",
              durationMin: 18,
              isFreePreview: false,
              summaryEn: "Strings and numbers.",
              videoUrl: "https://youtu.be/test123",
            },
          ],
        },
      ],
    });
    expect(crs.success).toBe(true);
  });

  it("deduplicates lesson slugs and computes total course duration", () => {
    const { modules, totalDurationMin } = normalizeModules([
      {
        titleEn: "Mod 1",
        order: 1,
        unlockAfterDays: 0,
        lessons: [
          {
            titleEn: "Intro Lesson",
            type: "VIDEO",
            order: 1,
            durationMin: 15,
            isFreePreview: true,
            summaryEn: "First intro",
            videoUrl: "https://cdn.example.com/1.mp4",
          },
          {
            titleEn: "Intro Lesson",
            type: "VIDEO",
            order: 2,
            durationMin: 20,
            isFreePreview: false,
            summaryEn: "Second intro",
            videoUrl: "https://cdn.example.com/2.mp4",
          },
        ],
      },
    ]);

    expect(totalDurationMin).toBe(35);
    expect(modules[0]?.lessons[0]?.slug).toBe("intro-lesson");
    expect(modules[0]?.lessons[1]?.slug).toBe("intro-lesson-2");
  });

  it("renders CoursePlayerClient with unlocked preview lesson and locked lesson state", () => {
    const sampleCourse = SEED_COURSES.find(
      (c) => c.slug === "workplace-communication-and-excel"
    )!;
    const lockedLesson = sampleCourse.modules.flatMap((module) => module.lessons)
      .find((lesson) => !lesson.isFreePreview)!;
    render(
      <CoursePlayerClient
        course={sampleCourse}
        isLoggedIn={false}
        initialEnrolled={false}
        initialCompletedSlugs={[]}
        initialCertificateId={null}
        initialLessonSlug={lockedLesson.slug}
      />
    );

    expect(screen.queryByRole("heading", { name: "Writing Emails People Read in 30 Seconds" })).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", {
        name: /5 Excel Formulas Used in 80% of Office Work/i,
      })
    );
    expect(
      screen.getByRole("heading", {
        name: "5 Excel Formulas Used in 80% of Office Work",
      })
    ).toBeInTheDocument();

    const lockedLessonBtn = screen.getByRole("button", {
      name: /Pivot Summaries & Weekly Trackers/i,
    });
    expect(lockedLessonBtn).toBeDisabled();
  });

  it("opens an enrolled learner's selected lesson from the dashboard link", () => {
    const course = SEED_COURSES.find((item) => item.slug === "workplace-communication-and-excel")!;
    const [first, second, third] = course.modules.flatMap((module) => module.lessons);
    if (!first || !second || !third) throw new Error("Expected three lessons in the course fixture.");
    const playerProps = {
      course,
      isLoggedIn: true,
      initialEnrolled: true,
      initialCompletedSlugs: [first.slug],
      initialCertificateId: null,
    };

    const { unmount } = render(<CoursePlayerClient {...playerProps} initialLessonSlug={third.slug} />);
    expect(screen.getByRole("heading", { name: third.titleEn })).toBeInTheDocument();
    unmount();

    render(<CoursePlayerClient {...playerProps} initialLessonSlug="removed-lesson" />);
    expect(screen.getByRole("heading", { name: second.titleEn })).toBeInTheDocument();
  });

  it("updates dashboard lesson progress and offers the next unfinished lesson", async () => {
    const course = SEED_COURSES.find((item) => item.slug === "workplace-communication-and-excel")!;
    const [first, second] = course.modules.flatMap((module) => module.lessons);
    if (!first || !second) throw new Error("Expected two lessons in the course fixture.");
    const fetch = vi.fn().mockResolvedValue(Response.json({ completedLessonSlugs: [first.slug] }));
    vi.stubGlobal("fetch", fetch);

    render(<CoursePlayerClient course={course} isLoggedIn initialEnrolled initialCompletedSlugs={[]} initialCertificateId={null} />);
    fireEvent.click(screen.getByRole("button", { name: "Mark complete" }));

    fireEvent.click(await screen.findByRole("button", { name: "Next lesson" }));
    expect(screen.getByRole("heading", { name: second.titleEn })).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledWith(`/api/enrollments/${course.slug}/progress`, expect.objectContaining({ method: "PATCH" }));
    expect(router.refresh).toHaveBeenCalled();
  });

  it("shows free enroll CTA for free courses and Pay button for paid courses", () => {
    const freeCourse = SEED_COURSES.find((c) => c.isFree)!;
    const paidCourse = SEED_COURSES.find((c) => !c.isFree && c.pricePaise > 0)!;

    const { unmount } = render(
      <CoursePlayerClient
        course={freeCourse}
        isLoggedIn={true}
        initialEnrolled={false}
        initialCompletedSlugs={[]}
        initialCertificateId={null}
      />
    );
    expect(
      screen.getByRole("button", { name: /Enroll Free Now/i })
    ).toBeInTheDocument();
    unmount();

    render(
      <CoursePlayerClient
        course={paidCourse}
        isLoggedIn={true}
        initialEnrolled={false}
        initialCompletedSlugs={[]}
        initialCertificateId={null}
      />
    );
    expect(
      screen.getByRole("button", { name: /Pay .* & Enroll/i })
    ).toBeInTheDocument();
  });

  it("opens My Courses after a free enrollment succeeds", async () => {
    const course = SEED_COURSES.find((item) => item.isFree)!;
    const fetch = vi.fn().mockResolvedValue(Response.json({ ok: true }));
    vi.stubGlobal("fetch", fetch);

    render(
      <CoursePlayerClient course={course} isLoggedIn initialEnrolled={false} initialCompletedSlugs={[]} initialCertificateId={null} />
    );
    fireEvent.click(screen.getByRole("button", { name: /enroll free now/i }));

    await waitFor(() => expect(router.replace).toHaveBeenCalledWith(`/dashboard/courses?enrolled=${course.slug}`));
    expect(fetch).toHaveBeenCalledWith("/api/enrollments", expect.objectContaining({ method: "POST" }));
    expect(screen.queryByRole("button", { name: /mark complete/i })).not.toBeInTheDocument();
  });

  it("opens My Courses after a paid enrollment is confirmed", async () => {
    const course = SEED_COURSES.find((item) => !item.isFree && item.pricePaise > 0)!;
    const fetch = vi.fn()
      .mockResolvedValueOnce(Response.json({ mode: "test", orderId: "order-test", amountPaise: course.pricePaise, courseTitle: course.titleEn }))
      .mockResolvedValueOnce(Response.json({ ok: true }));
    vi.stubGlobal("fetch", fetch);

    render(
      <CoursePlayerClient course={course} isLoggedIn initialEnrolled={false} initialCompletedSlugs={[]} initialCertificateId={null} />
    );
    fireEvent.click(screen.getByRole("button", { name: /pay .* & enroll/i }));
    const pay = await screen.findByRole("button", { name: /pay .*\(upi\)/i });
    expect(router.replace).not.toHaveBeenCalled();

    fireEvent.click(pay);
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith(`/dashboard/courses?enrolled=${course.slug}`));
    expect(fetch).toHaveBeenCalledWith("/api/payments/verify", expect.objectContaining({ method: "POST" }));
  });
});
