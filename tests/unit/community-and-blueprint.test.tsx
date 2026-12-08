import { describe, expect, it } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { SEED_CATEGORIES, SEED_COURSES } from "@/lib/catalog/courses";
import { SEED_COMMUNITY_POSTS } from "@/lib/community/posts";
import { CommunityBoardClient } from "@/components/public/community-board-client";

describe("CEO Blueprint: 12 Skill Categories, Practical Lessons & Community", () => {
  it("includes all 12 practical skill domains and flagship lessons", () => {
    const names = SEED_CATEGORIES.map((c) => c.nameEn);
    for (const expected of [
      "Home Repairs & Maintenance",
      "Food & Cooking",
      "Business & Entrepreneurship",
      "Banking & Finance",
      "Arts & Creativity",
      "Technology & Digital Skills",
      "Beauty & Lifestyle",
      "Construction & Skilled Trades",
      "Agriculture & Gardening",
      "Automotive & Mechanics",
      "Communication & Personal Skills",
      "Health & Fitness",
    ]) {
      expect(names).toContain(expected);
    }

    const titles = SEED_COURSES.map((c) => c.titleEn);
    expect(titles).toContain("How to Fix a Leaking Tap");
    expect(titles).toContain("How to Make Restaurant-Style Samosas");
    expect(titles).toContain("How to Paint a Wall Like a Professional");
    expect(titles).toContain("How to Change a Switchboard Safely");
    expect(titles).toContain("How to Create Your First Business Website");
    expect(titles).toContain("How to Understand a Loan Application");
  });

  it("renders CommunityBoardClient and filters discussions by search and category", () => {
    render(
      <CommunityBoardClient
        initialPosts={SEED_COMMUNITY_POSTS}
        categories={SEED_CATEGORIES}
        isSignedIn={false}
      />
    );

    expect(
      screen.getByText(/How do I tell if my kitchen tap has a washer/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/samosa dough/i)).toBeInTheDocument();

    const search = screen.getByLabelText("Search community discussions");
    fireEvent.change(search, { target: { value: "samosa" } });
    expect(screen.getByText(/samosa dough/i)).toBeInTheDocument();
    expect(screen.queryByText(/ceramic cartridge/i)).not.toBeInTheDocument();

    fireEvent.change(search, { target: { value: "" } });
    const catSelect = screen.getByLabelText("Filter discussions by skill category");
    fireEvent.change(catSelect, { target: { value: "banking-finance" } });
    expect(screen.getByText(/Key Fact Statement/i)).toBeInTheDocument();
  });
});
