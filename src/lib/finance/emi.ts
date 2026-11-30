export interface EmiBreakdown {
  principal: number;
  annualRatePercent: number;
  tenureMonths: number;
  monthlyEmi: number;
  totalInterest: number;
  totalPayable: number;
  interestSharePercent: number;
}

export interface FlatVsReducingComparison {
  reducing: EmiBreakdown;
  flatMonthlyEmi: number;
  flatTotalInterest: number;
  flatTotalPayable: number;
  extraInterestPaidOnFlat: number;
  approximateEffectiveAprPercent: number;
}

export function formatInr(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

/**
 * Standard reducing-balance EMI:
 * EMI = P * r * (1 + r)^n / ((1 + r)^n - 1)
 */
export function calculateReducingEmi(
  principal: number,
  annualRatePercent: number,
  tenureMonths: number
): EmiBreakdown {
  const safePrincipal = Math.max(1000, principal);
  const safeTenure = Math.max(1, Math.round(tenureMonths));
  const safeRate = Math.max(0, annualRatePercent);

  if (safeRate === 0) {
    const monthlyEmi = safePrincipal / safeTenure;
    return {
      principal: safePrincipal,
      annualRatePercent: 0,
      tenureMonths: safeTenure,
      monthlyEmi,
      totalInterest: 0,
      totalPayable: safePrincipal,
      interestSharePercent: 0,
    };
  }

  const monthlyRate = safeRate / 12 / 100;
  const factor = Math.pow(1 + monthlyRate, safeTenure);
  const monthlyEmi = (safePrincipal * monthlyRate * factor) / (factor - 1);
  const totalPayable = monthlyEmi * safeTenure;
  const totalInterest = Math.max(0, totalPayable - safePrincipal);
  const interestSharePercent =
    totalPayable > 0 ? (totalInterest / totalPayable) * 100 : 0;

  return {
    principal: safePrincipal,
    annualRatePercent: safeRate,
    tenureMonths: safeTenure,
    monthlyEmi,
    totalInterest,
    totalPayable,
    interestSharePercent,
  };
}

/**
 * Approximates the true reducing-balance APR for a given flat interest quote
 * using bisection search so learners can see why "10% flat" costs far more than "10% reducing".
 */
export function estimateEffectiveReducingRateFromFlat(
  principal: number,
  flatAnnualRatePercent: number,
  tenureMonths: number
): number {
  if (flatAnnualRatePercent <= 0) return 0;
  const years = tenureMonths / 12;
  const targetEmi =
    (principal + principal * (flatAnnualRatePercent / 100) * years) /
    tenureMonths;

  let low = flatAnnualRatePercent;
  let high = Math.max(flatAnnualRatePercent * 3, 60);

  for (let i = 0; i < 40; i += 1) {
    const mid = (low + high) / 2;
    const { monthlyEmi } = calculateReducingEmi(principal, mid, tenureMonths);
    if (monthlyEmi < targetEmi) {
      low = mid;
    } else {
      high = mid;
    }
  }

  return Number(((low + high) / 2).toFixed(1));
}

export function compareFlatVsReducing(
  principal: number,
  quotedRatePercent: number,
  tenureMonths: number
): FlatVsReducingComparison {
  const reducing = calculateReducingEmi(
    principal,
    quotedRatePercent,
    tenureMonths
  );
  const years = reducing.tenureMonths / 12;
  const flatTotalInterest =
    reducing.principal * (quotedRatePercent / 100) * years;
  const flatTotalPayable = reducing.principal + flatTotalInterest;
  const flatMonthlyEmi = flatTotalPayable / reducing.tenureMonths;
  const extraInterestPaidOnFlat = Math.max(
    0,
    flatTotalInterest - reducing.totalInterest
  );
  const approximateEffectiveAprPercent = estimateEffectiveReducingRateFromFlat(
    reducing.principal,
    quotedRatePercent,
    reducing.tenureMonths
  );

  return {
    reducing,
    flatMonthlyEmi,
    flatTotalInterest,
    flatTotalPayable,
    extraInterestPaidOnFlat,
    approximateEffectiveAprPercent,
  };
}
