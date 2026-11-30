import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { HeroBannerCarousel } from "@/components/public/hero-banner-carousel";
import { InteractiveHeroPreview } from "@/components/public/interactive-hero-preview";
import { InteractiveStoryGallery } from "@/components/public/interactive-story-gallery";

describe("Interactive Home Showcase, Hero Carousel & Animations", () => {
  it("advances HeroBannerCarousel slides with controls and omits Powered by F2 Fintech inside the banner", async () => {
    render(<HeroBannerCarousel />);
    expect(
      screen.getByRole("heading", {
        name: /Learn practical skills for career, business & life/i,
      })
    ).toBeInTheDocument();
    expect(screen.queryByText(/Powered by/i)).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("tab", { name: /Slide 2: Career & Tech Skills/i })
    );
    expect(
      await screen.findByRole("heading", {
        name: /Build real-world skills that move you ahead/i,
      })
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("tab", { name: /Slide 4: Personal Finance/i })
    );
    expect(
      await screen.findByRole("heading", {
        name: /Understand money, loans & credit with clarity/i,
      })
    ).toBeInTheDocument();
  });

  it("switches InteractiveHeroPreview tabs smoothly across Skills, Business, Academics, and Finance", async () => {
    render(<InteractiveHeroPreview />);
    expect(screen.getByText(/Career & Tech Skills/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /business/i }));
    expect(
      await screen.findByText(/Business & Startups/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /academics/i }));
    expect(
      await screen.findByText(/Academic Foundations/i)
    ).toBeInTheDocument();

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
});
