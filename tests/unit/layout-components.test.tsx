import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { PoweredByF2 } from "@/components/brand/powered-by-f2";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    refresh: vi.fn(),
  }),
  usePathname: () => "/",
}));

describe("Phase 1 Brand & Layout components", () => {
  beforeEach(() => {
    document.head.innerHTML = '<meta name="color-scheme" content="light">';
    document.documentElement.classList.remove("dark");
    localStorage.clear();
  });

  it("renders Powered by F2 Fintech with official light and dark logos", () => {
    render(<PoweredByF2 />);
    const logos = screen.getAllByAltText("F2 Fintech");
    expect(logos.length).toBe(2);
    expect(screen.getByText("Powered by")).toBeInTheDocument();
  });

  it("renders SiteFooter with F2 attribution and educational disclaimer", () => {
    render(<SiteFooter />);
    expect(
      screen.getByText(
        /Usool School provides educational content only, not professional advice\./i
      )
    ).toBeInTheDocument();
    expect(screen.getAllByText("F2 Fintech").length).toBeGreaterThan(0);
  });

  it("renders SiteHeader without Powered by badge and toggles light/dark theme", () => {
    render(<SiteHeader />);
    expect(screen.queryByText(/Powered by/i)).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Sign in/i })).toBeInTheDocument();

    const toggle = screen.getByRole("button", {
      name: /switch to dark theme/i,
    });
    fireEvent.click(toggle);

    expect(
      document.querySelector('meta[name="color-scheme"]')?.getAttribute("content")
    ).toBe("dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(localStorage.getItem("color-scheme")).toBe("dark");

    fireEvent.click(
      screen.getByRole("button", { name: /switch to light theme/i })
    );
    expect(
      document.querySelector('meta[name="color-scheme"]')?.getAttribute("content")
    ).toBe("light");
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(localStorage.getItem("color-scheme")).toBeNull();
  });

  it("shows Dashboard, Admin, and Sign out when user is signed in", () => {
    render(
      <SiteHeader
        initialUser={{
          id: "u1",
          email: "admin@usoolschool.in",
          name: "Talha",
          role: "ADMIN",
        }}
      />
    );
    expect(screen.queryByRole("link", { name: /Sign in/i })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Dashboard/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Admin/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Sign out/i })).toBeInTheDocument();
  });
});
