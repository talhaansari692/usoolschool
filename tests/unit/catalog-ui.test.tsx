import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { SEED_COURSES } from "@/lib/catalog/courses";
import { CourseCatalogClient } from "@/components/public/course-catalog-client";
import { EmailOtpAuth } from "@/components/auth/email-otp-auth";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    refresh: vi.fn(),
  }),
}));

describe("Catalog & Email OTP Login UI", () => {
  it("renders all 6 seeded courses and filters by search and free tier", () => {
    render(<CourseCatalogClient courses={SEED_COURSES} />);
    expect(screen.getByText(/Showing 6 of 6 courses/i)).toBeInTheDocument();

    const searchInput = screen.getByLabelText("Search courses");
    fireEvent.change(searchInput, { target: { value: "CIBIL" } });
    expect(
      screen.getByText("Understanding Credit Score and Loans")
    ).toBeInTheDocument();
    expect(screen.getByText(/Showing 1 of 6 courses/i)).toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: "Free courses" }));
    expect(screen.getByText(/Showing 2 of 6 courses/i)).toBeInTheDocument();
  });

  it("renders Email OTP login card with Powered by F2 Fintech branding and no Google Auth", () => {
    render(<EmailOtpAuth />);
    expect(screen.getByText("Sign in or create account")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /send 6-digit otp/i })).toBeInTheDocument();
    expect(screen.getByText("Powered by")).toBeInTheDocument();
    expect(screen.queryByText(/google/i)).not.toBeInTheDocument();
  });
});
