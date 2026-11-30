import type { LiteracyLevel } from "@/lib/db/models/user";

export interface LiteracyQuestion {
  id: string;
  prompt: string;
  options: { id: string; label: string }[];
  correctId: string;
  explanation: string;
}

export const ONBOARDING_GOALS = [
  { id: "build-budget", label: "Build a monthly budget & emergency fund" },
  { id: "improve-credit", label: "Understand CIBIL score & loans" },
  { id: "start-investing", label: "Learn investing basics (SIP, PPF, EPF)" },
  { id: "plan-taxes", label: "Plan salaried taxes & ITR" },
  { id: "msme-cashflow", label: "Manage MSME / shop cash flow & GST" },
  { id: "protect-family", label: "Choose term & health insurance cleanly" },
] as const;

export const LITERACY_QUESTIONS: LiteracyQuestion[] = [
  {
    id: "q1",
    prompt:
      "Before putting money into long-term investments, how many months of essential expenses is usually kept in an easily accessible emergency fund?",
    options: [
      { id: "a", label: "0 months — invest every rupee immediately" },
      { id: "b", label: "3 to 6 months of essential expenses" },
      { id: "c", label: "5 years in a locked-in property" },
    ],
    correctId: "b",
    explanation:
      "An accessible 3–6 month emergency buffer protects you from taking high-interest debt during unexpected events.",
  },
  {
    id: "q2",
    prompt:
      "Which habit usually helps keep your CIBIL credit score healthy over time?",
    options: [
      { id: "a", label: "Paying every EMI/bill on time and keeping card usage under 30%" },
      { id: "b", label: "Applying for 5 credit cards in the same week" },
      { id: "c", label: "Paying only the minimum due every month forever" },
    ],
    correctId: "a",
    explanation:
      "On-time repayments and low credit utilization are the two strongest drivers of a steady credit profile.",
  },
  {
    id: "q3",
    prompt:
      "If inflation is 6% a year and money sits in cash earning 0%, what happens to your purchasing power over 10 years?",
    options: [
      { id: "a", label: "It doubles" },
      { id: "b", label: "It stays identical" },
      { id: "c", label: "It buys noticeably fewer goods and services" },
    ],
    correctId: "c",
    explanation:
      "Inflation steadily erodes what fixed cash can buy over time.",
  },
  {
    id: "q4",
    prompt:
      "What is the primary purpose of pure term life insurance?",
    options: [
      { id: "a", label: "Protecting dependents financially if the earning member passes away" },
      { id: "b", label: "Guaranteeing double returns in 3 years" },
      { id: "c", label: "Replacing a savings bank account" },
    ],
    correctId: "a",
    explanation:
      "Pure term insurance focuses on affordable protection for dependents, separate from savings products.",
  },
  {
    id: "q5",
    prompt:
      "For a small shop or MSME, why should business income and personal household expenses use separate bank accounts?",
    options: [
      { id: "a", label: "To clearly see actual business cash flow and keep clean books" },
      { id: "b", label: "Because UPI only works on personal accounts" },
      { id: "c", label: "So GST never applies" },
    ],
    correctId: "a",
    explanation:
      "Separating business and personal accounts prevents silent cash leakage and makes bank/GST records clean.",
  },
];

export function computeLiteracyResult(answers: Record<string, string>): {
  score: number;
  level: LiteracyLevel;
} {
  let score = 0;
  for (const question of LITERACY_QUESTIONS) {
    if (answers[question.id] === question.correctId) {
      score += 1;
    }
  }

  let level: LiteracyLevel = "BEGINNER";
  if (score >= 4) {
    level = "INTERMEDIATE";
  }

  return { score, level };
}
