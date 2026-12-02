import type { LiteracyLevel } from "@/lib/db/models/user";

export interface LiteracyQuestion {
  id: string;
  prompt: string;
  options: { id: string; label: string }[];
  correctId: string;
  explanation: string;
}

export const ONBOARDING_GOALS = [
  { id: "career-skills", label: "Build workplace communication & Excel skills" },
  { id: "ai-productivity", label: "Use AI & digital tools for faster work & study" },
  { id: "study-systems", label: "Master study systems, recall & concept clarity" },
  { id: "msme-cashflow", label: "Grow small business operations, cash flow & GST" },
  { id: "build-budget", label: "Manage everyday budgets & emergency savings" },
  { id: "improve-credit", label: "Understand CIBIL scores, loans & salaried taxes" },
] as const;

export const LITERACY_QUESTIONS: LiteracyQuestion[] = [
  {
    id: "q1",
    prompt:
      "What makes a workplace email or team update easiest to act on quickly?",
    options: [
      { id: "a", label: "Writing long paragraphs without a clear ask" },
      { id: "b", label: "Leading with context, clear action needed, and deadline" },
      { id: "c", label: "Using technical jargon so it sounds formal" },
    ],
    correctId: "b",
    explanation:
      "Clear Context-Action-Deadline structure saves time and prevents misunderstandings.",
  },
  {
    id: "q2",
    prompt:
      "Which study method builds stronger long-term memory than passive re-reading?",
    options: [
      { id: "a", label: "Active recall and spaced revision over 1-3-7 days" },
      { id: "b", label: "Highlighting every line of a textbook once" },
      { id: "c", label: "Cramming everything the night before an exam" },
    ],
    correctId: "a",
    explanation:
      "Retrieving concepts from memory strengthens retention far better than passive reading.",
  },
  {
    id: "q3",
    prompt:
      "When using an AI assistant for drafting or research, what is the best habit?",
    options: [
      { id: "a", label: "Paste confidential client records directly" },
      { id: "b", label: "Copy the first answer without checking facts" },
      { id: "c", label: "Give clear role, constraints, and verify key facts yourself" },
    ],
    correctId: "c",
    explanation:
      "Structured prompts plus human verification keep quality high and data safe.",
  },
  {
    id: "q4",
    prompt:
      "For a growing business or shop, why keep business cash separate from personal spending?",
    options: [
      { id: "a", label: "To clearly see true business cash flow and keep clean records" },
      { id: "b", label: "Because digital payments only work on one account" },
      { id: "c", label: "To avoid tracking daily expenses" },
    ],
    correctId: "a",
    explanation:
      "Separate accounts prevent silent cash leakage and simplify GST and tax records.",
  },
  {
    id: "q5",
    prompt:
      "When comparing two loan offers, which figure shows the true yearly cost of borrowing?",
    options: [
      { id: "a", label: "Only the monthly marketing banner rate" },
      { id: "b", label: "The effective reducing APR and total repayment in the Key Fact Statement" },
      { id: "c", label: "The processing fee alone" },
    ],
    correctId: "b",
    explanation:
      "Comparing effective reducing APR and total payable amount prevents hidden flat-rate surprises.",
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
