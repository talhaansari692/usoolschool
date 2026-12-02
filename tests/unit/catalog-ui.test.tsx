import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { SEED_CATEGORIES, SEED_COURSES } from "@/lib/catalog/courses";
import { CourseCatalogClient } from "@/components/public/course-catalog-client";
import { EmailOtpAuth } from "@/components/auth/email-otp-auth";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    refresh: vi.fn(),
  }),
}));

describe("Catalog & Email OTP Login UI", () => {
  it("renders all seeded multi-category courses and filters by search, category, and free tier", () => {
    const totalCount = SEED_COURSES.length;
    const freeCount = SEED_COURSES.filter((c) => c.isFree).length;

    render(
      <CourseCatalogClient
        courses={SEED_COURSES}
        categories={SEED_CATEGORIES}
      />
    );
    expect(
      screen.getByText(new RegExp(`Showing ${totalCount} of ${totalCount} courses`, "i"))
    ).toBeInTheDocument();

    const searchInput = screen.getByLabelText("Search courses");
    fireEvent.change(searchInput, { target: { value: "CIBIL" } });
    expect(
      screen.getByText("Understanding Credit Score and Loans")
    ).toBeInTheDocument();
    expect(
      screen.getByText(new RegExp(`Showing 1 of ${totalCount} courses`, "i"))
    ).toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: "Free courses" }));
    expect(
      screen.getByText(new RegExp(`Showing ${freeCount} of ${totalCount} courses`, "i"))
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "All pricing" }));
    const categorySelect = screen.getByLabelText("Filter by category");
    fireEvent.change(categorySelect, { target: { value: "career-tech-skills" } });
    expect(
      screen.getByText("Workplace Communication & Excel Essentials")
    ).toBeInTheDocument();
  });

  it("renders Email OTP login card with Powered by F2 Fintech branding and no Google Auth", () => {
    render(<EmailOtpAuth />);
    expect(screen.getByText("Sign in or create account")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /send 6-digit otp/i })).toBeInTheDocument();
    expect(screen.getByText("Powered by")).toBeInTheDocument();
    expect(screen.queryByText(/google/i)).not.toBeInTheDocument();
  });
});
