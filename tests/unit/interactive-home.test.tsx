import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { HeroBannerCarousel } from "@/components/public/hero-banner-carousel";
import { InstructorAvatar } from "@/components/public/instructor-avatar";
import { InteractiveHeroPreview } from "@/components/public/interactive-hero-preview";
import { InteractiveStoryGallery } from "@/components/public/interactive-story-gallery";
import { LandingScrollShowcase } from "@/components/public/landing-scroll-showcase";
import { matchCoursesByInterest } from "@/lib/ai/course-matcher";
import { SEED_CATEGORIES, SEED_COURSES, SEED_INSTRUCTORS } from "@/lib/catalog/courses";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    refresh: vi.fn(),
  }),
  usePathname: () => "/",
}));

describe("Interactive Home Showcase, AI Matcher & Components", () => {
  it("renders clean hero with AI interest finder and suggests matching courses", async () => {
    render(<HeroBannerCarousel />);
    expect(
      screen.getByRole("heading", { name: /Learn from the Doers\./i })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Real People\. Real Skills\. Real Learning\./i)
    ).toBeInTheDocument();
    expect(screen.queryByText(/Powered by/i)).not.toBeInTheDocument();

    const videos = document.querySelectorAll("video");
    expect(videos.length).toBeGreaterThan(0);
    for (const video of videos) {
      expect(video).toHaveAttribute("src", "/videos/hero-doers-loop.mp4");
      expect(video.loop).toBe(true);
      expect(video.muted).toBe(true);
      expect(video.playbackRate).toBe(0.75);
    }

    const input = screen.getByLabelText("Type your learning interest");
    fireEvent.change(input, { target: { value: "Excel" } });

    expect(
      await screen.findByText("Workplace Communication & Excel Essentials")
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Academics" }));
    fireEvent.change(input, { target: { value: "" } });
    expect(
      await screen.findByText("Smart Study Systems & Concept Mastery")
    ).toBeInTheDocument();
  });

  it("matches diverse courses cleanly via matchCoursesByInterest", () => {
    const aiMatches = matchCoursesByInterest("AI prompts", SEED_COURSES);
    expect(aiMatches[0]?.course.slug).toBe(
      "ai-productivity-for-students-and-teams"
    );

    const creditMatches = matchCoursesByInterest("CIBIL loan EMI", SEED_COURSES);
    expect(creditMatches[0]?.course.slug).toBe(
      "understanding-credit-score-and-loans"
    );
  });

  it("switches InteractiveHeroPreview tabs smoothly across Skills, Business, Academics, and Finance", async () => {
    render(<InteractiveHeroPreview />);
    expect(screen.getByText(/Career & Tech Skills/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /business/i }));
    expect(await screen.findByText(/Business & Startups/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /academics/i }));
    expect(await screen.findByText(/Academic Foundations/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /finance/i }));
    expect(
      await screen.findByText(/Money & Financial Literacy/i)
    ).toBeInTheDocument();
  });

  it("switches InteractiveStoryGallery stories and updates active real photo", async () => {
    render(<InteractiveStoryGallery />);
    expect(
      screen.getByAltText(/glass of indian masala chai/i)
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: /msme & shopkeepers/i })
    );
    expect(
      await screen.findByAltText(/indian shopkeeper at a local neighbourhood store/i)
    ).toBeInTheDocument();
  });

  it("assigns photo URLs to all seeded instructors and InstructorAvatar falls back on error", () => {
    for (const instructor of SEED_INSTRUCTORS) {
      expect(instructor.photoUrl).toMatch(/^https:\/\//);
    }

    const firstInstructor = SEED_INSTRUCTORS[0];
    expect(firstInstructor).toBeDefined();
    if (!firstInstructor) return;

    render(
      <InstructorAvatar
        name={firstInstructor.name}
        photoUrl={firstInstructor.photoUrl}
      />
    );
    const img = screen.getByRole("img", { name: firstInstructor.name });
    expect(img).toHaveAttribute("src", firstInstructor.photoUrl);

    fireEvent.error(img);
    expect(screen.getByText("MK")).toBeInTheDocument();
  });

  it("renders LandingScrollShowcase bento categories, practical lessons, pillars, and Doers strip", () => {
    render(
      <LandingScrollShowcase
        categories={SEED_CATEGORIES}
        courses={SEED_COURSES}
      />
    );

    expect(
      screen.getByRole("heading", { name: /Explore Skills Categories/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /Popular Practical Lessons/i })
    ).toBeInTheDocument();
    expect(screen.getByText("Watch & Learn")).toBeInTheDocument();
    expect(screen.getByText("Practice & Apply")).toBeInTheDocument();
    expect(screen.getByText("Join the Community")).toBeInTheDocument();
    expect(screen.getAllByText("Become a Trainer").length).toBeGreaterThan(0);
    expect(
      screen.getByText(/Ready to Start Your Learning Journey\?/i)
    ).toBeInTheDocument();

    const moreBtn = screen.getByRole("button", { name: /More/i });
    fireEvent.click(moreBtn);
    expect(screen.getByText("Show Top 5")).toBeInTheDocument();
  });
});
