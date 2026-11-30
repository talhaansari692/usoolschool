import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { PoweredByF2 } from "@/components/brand/powered-by-f2";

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

  it("renders SiteFooter with F2 attribution and mandatory financial education disclaimer", () => {
    render(<SiteFooter />);
    expect(
      screen.getByText(/Usool School provides financial education only, not investment, tax or legal advice\./i)
    ).toBeInTheDocument();
    expect(screen.getAllByText("F2 Fintech").length).toBeGreaterThan(0);
  });

  it("renders SiteHeader in light mode by default and toggles between light and dark", () => {
    render(<SiteHeader />);
    const toggle = screen.getByRole("button", { name: /switch to dark theme/i });
    fireEvent.click(toggle);

    expect(
      document.querySelector('meta[name="color-scheme"]')?.getAttribute("content")
    ).toBe("dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(localStorage.getItem("color-scheme")).toBe("dark");

    fireEvent.click(screen.getByRole("button", { name: /switch to light theme/i }));
    expect(
      document.querySelector('meta[name="color-scheme"]')?.getAttribute("content")
    ).toBe("light");
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(localStorage.getItem("color-scheme")).toBeNull();
  });
});
