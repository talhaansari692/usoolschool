import { describe, expect, it } from "vitest";
import {
  courseReviewSchema,
  instructorApplicationSchema,
} from "@/lib/admin/schemas";

describe("Instructor Onboarding & Course Review Schemas", () => {
  it("validates valid instructor onboarding applications", () => {
    const parsed = instructorApplicationSchema.safeParse({
      name: "Aarav Mehta",
      role: "Senior Excel Practitioner",
      city: "Noida",
      specialty: "Excel Automation & Dashboards",
      categorySlug: "career-tech-skills",
      bio: "10+ years building real-world financial and MIS automation systems.",
      sampleVideoUrl: "https://example.com/demo.mp4",
    });
    expect(parsed.success).toBe(true);
  });

  it("rejects invalid sample video URLs and short bios", () => {
    const parsed = instructorApplicationSchema.safeParse({
      name: "Aarav",
      role: "Trainer",
      city: "Delhi",
      specialty: "Excel",
      categorySlug: "career-tech-skills",
      bio: "Too short",
      sampleVideoUrl: "javascript:alert(1)",
    });
    expect(parsed.success).toBe(false);
  });

  it("validates admin course review decisions", () => {
    expect(
      courseReviewSchema.safeParse({ decision: "APPROVE" }).success
    ).toBe(true);
    expect(
      courseReviewSchema.safeParse({
        decision: "REJECT",
        reviewNotes: "Audio clarity low in Lesson 2",
      }).success
    ).toBe(true);
    expect(
      courseReviewSchema.safeParse({ decision: "INVALID" }).success
    ).toBe(false);
  });
});
