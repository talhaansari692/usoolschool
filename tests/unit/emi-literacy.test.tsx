import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import {
  calculateReducingEmi,
  compareFlatVsReducing,
  estimateEffectiveReducingRateFromFlat,
  formatInr,
} from "@/lib/finance/emi";
import { EmiLiteracyCalculator } from "@/components/public/emi-literacy-calculator";

describe("Loan, EMI & Interest Literacy Math", () => {
  it("calculates standard reducing-balance EMI and total interest accurately", () => {
    const res = calculateReducingEmi(500000, 12, 36);
    expect(Math.round(res.monthlyEmi)).toBe(16607);
    expect(Math.round(res.totalInterest)).toBe(97858);
    expect(Math.round(res.totalPayable)).toBe(597858);
  });

  it("shows higher effective APR and extra interest on flat-rate loans", () => {
    const comp = compareFlatVsReducing(500000, 12, 36);
    expect(comp.flatTotalInterest).toBe(180000);
    expect(comp.extraInterestPaidOnFlat).toBeGreaterThan(80000);
    expect(comp.approximateEffectiveAprPercent).toBeGreaterThan(20);
    expect(
      estimateEffectiveReducingRateFromFlat(500000, 10, 36)
    ).toBeGreaterThan(17);
    expect(formatInr(500000)).toBe("₹5,00,000");
  });

  it("renders EmiLiteracyCalculator and updates on preset click", () => {
    render(<EmiLiteracyCalculator />);
    expect(
      screen.getByText(/Check your real loan cost/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/₹16,607/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Home ₹25L/i }));
    expect(screen.getByText(/8\.75% reducing p\.a\./i)).toBeInTheDocument();
    expect(screen.getAllByText(/₹25,00,000/).length).toBeGreaterThanOrEqual(2);
  });
});
