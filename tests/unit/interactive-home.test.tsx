import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { HeroBannerCarousel } from "@/components/public/hero-banner-carousel";
import { InteractiveHeroPreview } from "@/components/public/interactive-hero-preview";
import { InteractiveStoryGallery } from "@/components/public/interactive-story-gallery";

describe("Interactive Home Showcase, Hero Carousel & Animations", () => {
  it("advances HeroBannerCarousel slides with controls and omits Powered by F2 Fintech inside the banner", async () => {
    render(<HeroBannerCarousel />);
    expect(
      screen.getByText(/Loan, EMI & Interest Literacy/i)
    ).toBeInTheDocument();
    expect(screen.queryByText(/Powered by/i)).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("tab", { name: /Slide 2: Classroom/i })
    );
    expect(
      await screen.findByText(/Financial Education for India/i)
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("tab", { name: /Slide 4: Local Business/i })
    );
    expect(
      await screen.findByText(/MSME & Shop Finance/i)
    ).toBeInTheDocument();
  });

  it("switches InteractiveHeroPreview tabs smoothly between EMI, CIBIL, and Prepay", async () => {
    render(<InteractiveHeroPreview />);
    expect(
      screen.getByText(/₹5,00,000 loan · 12% p\.a\./i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /cibil/i }));
    expect(
      await screen.findByText("Credit score habits")
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /prepay/i }));
    expect(
      await screen.findByText("Close loans faster")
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
