import type { CourseLevel, IModuleItem } from "@/lib/db/models/course";

export interface CatalogCourse {
  slug: string;
  titleEn: string;
  titleHi: string;
  subtitleEn: string;
  descriptionEn: string;
  categorySlug: string;
  categoryNameEn: string;
  tags: string[];
  level: CourseLevel;
  language: "EN" | "HI";
  pricePaise: number;
  isFree: boolean;
  instructorName: string;
  instructorRole: string;
  instructorBio: string;
  thumbnailAlt: string;
  outcomes: string[];
  totalDurationMin: number;
  modules: IModuleItem[];
}

export interface CatalogLiveClass {
  slug: string;
  titleEn: string;
  description: string;
  hostName: string;
  hostRole: string;
  startsAtIso: string;
  durationMin: number;
  capacity: number;
  isFree: boolean;
  pricePaise: number;
  topicTag: string;
}

export interface CatalogInstructor {
  name: string;
  role: string;
  city: string;
  specialty: string;
  bio: string;
  coursesCount: number;
}

export const SEED_COURSES: CatalogCourse[] = [
  {
    slug: "money-basics-indian-households",
    titleEn: "Money Basics for Everyday Life",
    titleHi: "रोज़मर्रा के जीवन के लिए पैसे की बुनियादी समझ",
    subtitleEn:
      "Build a practical rupee budget around UPI, salary cycles, and an emergency fund.",
    descriptionEn:
      "Designed for college students, first-time earners, and families across India. Learn how to track small UPI outflows, separate needs from wants, build a 3-to-6 month emergency buffer in liquid accounts, and avoid common debt traps.",
    categorySlug: "budgeting-saving",
    categoryNameEn: "Budgeting & Saving",
    tags: ["budgeting", "upi", "emergency-fund", "beginner"],
    level: "BEGINNER",
    language: "EN",
    pricePaise: 0,
    isFree: true,
    instructorName: "Ananya Deshmukh",
    instructorRole: "Financial Educator, Mumbai",
    instructorBio:
      "11 years teaching household cash-flow and savings literacy workshops across Maharashtra and Gujarat.",
    thumbnailAlt:
      "Open notebook and calculator on a wooden table for monthly household budgeting",
    outcomes: [
      "Create a 50/30/20 style monthly budget adapted for Indian rent and family support",
      "Audit recurring UPI, subscription, and festive spending without guilt",
      "Calculate your exact 6-month emergency fund target and store it safely",
      "Compare savings accounts, sweep-in FDs, and recurring deposits clearly",
    ],
    totalDurationMin: 115,
    modules: [
      {
        titleEn: "Module 1: Seeing Where Your Rupees Actually Go",
        order: 1,
        unlockAfterDays: 0,
        lessons: [
          {
            slug: "why-upi-feels-invisible",
            titleEn: "Why Small UPI Payments Add Up Fast",
            type: "VIDEO",
            order: 1,
            durationMin: 14,
            isFreePreview: true,
            summaryEn:
              "How 4–6 daily ₹80–₹200 UPI scans turn into ₹12,000 a month — and a 5-minute Sunday check-in habit.",
          },
          {
            slug: "needs-wants-responsibilities",
            titleEn: "Needs, Wants, and Family Responsibilities",
            type: "ARTICLE",
            order: 2,
            durationMin: 12,
            isFreePreview: true,
            summaryEn:
              "Adapting classic budgeting rules when you send money home or share household bills.",
          },
          {
            slug: "monthly-rupee-worksheet",
            titleEn: "Printable Monthly Rupee Worksheet",
            type: "PDF",
            order: 3,
            durationMin: 15,
            isFreePreview: false,
            summaryEn:
              "A one-page bilingual budget template you can fill in on paper or spreadsheet.",
          },
        ],
      },
      {
        titleEn: "Module 2: Emergency Funds & Banking Hygiene",
        order: 2,
        unlockAfterDays: 0,
        lessons: [
          {
            slug: "three-to-six-month-buffer",
            titleEn: "How Much Emergency Cash Do You Need?",
            type: "VIDEO",
            order: 1,
            durationMin: 18,
            isFreePreview: false,
            summaryEn:
              "Calculating essential expenses for salaried vs. freelance earners.",
          },
          {
            slug: "fd-rd-sweep-in-basics",
            titleEn: "Savings Accounts, Sweep-In FDs & RDs Explained",
            type: "VIDEO",
            order: 2,
            durationMin: 16,
            isFreePreview: false,
            summaryEn:
              "Understanding liquidity, DICGC ₹5 lakh deposit insurance, and premature withdrawal rules.",
          },
          {
            slug: "money-basics-check",
            titleEn: "Module Knowledge Check",
            type: "QUIZ",
            order: 3,
            durationMin: 10,
            isFreePreview: false,
            summaryEn:
              "8 scenario-based questions to verify your budgeting fundamentals.",
          },
        ],
      },
    ],
  },
  {
    slug: "understanding-credit-score-and-loans",
    titleEn: "Understanding Credit Score and Loans",
    titleHi: "क्रेडिट स्कोर और लोन की पूरी समझ",
    subtitleEn:
      "Read your CIBIL report, avoid hidden loan fees, and compare EMIs accurately.",
    descriptionEn:
      "Before you sign a personal loan, education loan, credit card, or home loan agreement, learn how credit bureaus score your history, what reducing-balance vs. flat interest means, and how to recover safely from missed EMIs.",
    categorySlug: "credit-loans",
    categoryNameEn: "Credit & Loans",
    tags: ["cibil", "credit-score", "emi", "loans"],
    level: "BEGINNER",
    language: "EN",
    pricePaise: 49900,
    isFree: false,
    instructorName: "Raghavendra Nair",
    instructorRole: "Former Retail Credit Analyst, Bengaluru",
    instructorBio:
      "Reviewed 15,000+ Indian retail and MSME credit files before moving into consumer financial literacy.",
    thumbnailAlt:
      "Indian family discussing loan documents together at a dining table",
    outcomes: [
      "Decode the 5 factors behind CIBIL, Experian, and CRIF scores",
      "Spot the difference between flat-rate and reducing-balance EMI quotes",
      "Check processing fees, prepayment clauses, and Key Fact Statements (KFS)",
      "Fix errors in your credit report using official dispute channels",
    ],
    totalDurationMin: 140,
    modules: [
      {
        titleEn: "Module 1: Inside Your Credit Report",
        order: 1,
        unlockAfterDays: 0,
        lessons: [
          {
            slug: "five-pillars-of-cibil",
            titleEn: "The 5 Factors That Move Your Score",
            type: "VIDEO",
            order: 1,
            durationMin: 18,
            isFreePreview: true,
            summaryEn:
              "Payment history, credit utilization under 30%, account age, credit mix, and hard enquiries.",
          },
          {
            slug: "reading-free-annual-report",
            titleEn: "Reading Your Free Annual Bureau Report",
            type: "ARTICLE",
            order: 2,
            durationMin: 15,
            isFreePreview: false,
            summaryEn:
              "Step-by-step guide to spotting DPD (Days Past Due) codes and closed-account mismatches.",
          },
        ],
      },
      {
        titleEn: "Module 2: Comparing Loans & Avoiding Traps",
        order: 2,
        unlockAfterDays: 0,
        lessons: [
          {
            slug: "flat-vs-reducing-interest",
            titleEn: "Flat Rate vs. Reducing Balance: Real Rupee Math",
            type: "VIDEO",
            order: 1,
            durationMin: 20,
            isFreePreview: false,
            summaryEn:
              "Why a 10% flat rate can cost nearly as much as an 18% reducing-balance loan.",
          },
          {
            slug: "rbi-key-fact-statement",
            titleEn: "How to Read an RBI Key Fact Statement (KFS)",
            type: "PDF",
            order: 2,
            durationMin: 15,
            isFreePreview: false,
            summaryEn:
              "Checklist of APR, penal charges, and foreclosure rights before signing.",
          },
          {
            slug: "credit-loans-quiz",
            titleEn: "EMI & Credit Score Assessment",
            type: "QUIZ",
            order: 3,
            durationMin: 12,
            isFreePreview: false,
            summaryEn:
              "Test your ability to evaluate real Indian loan offers.",
          },
        ],
      },
    ],
  },
  {
    slug: "investing-101-sips-ppf-and-goals",
    titleEn: "Investing 101: SIPs, PPF & Long-Term Goals",
    titleHi: "निवेश 101: एसआईपी, पीपीएफ और दीर्घकालिक लक्ष्य",
    subtitleEn:
      "Learn how inflation, compounding, EPF, PPF, and mutual fund SIPs work conceptually.",
    descriptionEn:
      "An educational primer on building long-term wealth habits in India. Understand inflation, asset classes (debt, equity, gold), how EPF and PPF work, what an expense ratio is in mutual funds, and how to align time horizons with risk — with zero stock tips or return promises.",
    categorySlug: "investing-basics",
    categoryNameEn: "Investing Basics",
    tags: ["sip", "ppf", "epf", "compounding"],
    level: "BEGINNER",
    language: "EN",
    pricePaise: 79900,
    isFree: false,
    instructorName: "Meera Kulkarni",
    instructorRole: "Curriculum Lead, Pune",
    instructorBio:
      "Designs plain-language investor education modules focused on risk awareness and asset allocation.",
    thumbnailAlt:
      "University student in India writing study notes on long-term saving principles",
    outcomes: [
      "Understand why 6% inflation silently reduces cash purchasing power",
      "Compare EPF, PPF, Sukanya Samriddhi, and debt/equity mutual funds",
      "Read a mutual fund factsheet: expense ratio, benchmark, exit load, and riskometer",
      "Distinguish regular vs. direct plans and spot mis-selling red flags",
    ],
    totalDurationMin: 165,
    modules: [
      {
        titleEn: "Module 1: Inflation, Time & Compounding",
        order: 1,
        unlockAfterDays: 0,
        lessons: [
          {
            slug: "inflation-and-purchasing-power",
            titleEn: "Why ₹1 Lakh Today Won't Buy the Same in 15 Years",
            type: "VIDEO",
            order: 1,
            durationMin: 16,
            isFreePreview: true,
            summaryEn:
              "Visualizing real returns (nominal return minus inflation and tax).",
          },
          {
            slug: "epf-ppf-explained",
            titleEn: "EPF, VPF, and PPF: Government-Backed Foundations",
            type: "ARTICLE",
            order: 2,
            durationMin: 18,
            isFreePreview: false,
            summaryEn:
              "Lock-in periods, EEE tax status, and withdrawal rules explained simply.",
          },
        ],
      },
      {
        titleEn: "Module 2: Mutual Funds & Asset Allocation Basics",
        order: 2,
        unlockAfterDays: 0,
        lessons: [
          {
            slug: "how-sips-work",
            titleEn: "How SIPs Work Through Market Ups and Downs",
            type: "VIDEO",
            order: 1,
            durationMin: 22,
            isFreePreview: false,
            summaryEn:
              "Rupee cost averaging, volatility expectations, and why time horizon matters.",
          },
          {
            slug: "reading-a-factsheet",
            titleEn: "Reading a Mutual Fund Factsheet Without Jargon",
            type: "PDF",
            order: 2,
            durationMin: 14,
            isFreePreview: false,
            summaryEn:
              "Annotated sample factsheet highlighting TER, exit load, and SEBI Riskometer.",
          },
        ],
      },
    ],
  },
  {
    slug: "tax-planning-for-salaried-people",
    titleEn: "Tax Planning for Salaried People",
    titleHi: "नौकरीपेशा लोगों के लिए टैक्स प्लानिंग",
    subtitleEn:
      "Compare Old vs. New Tax Regime, read Form 16, and file ITR-1 confidently.",
    descriptionEn:
      "Stop scrambling in February and March every year. Learn how CTC differs from in-hand salary, how TDS works on your payslip, when the New vs. Old Tax Regime makes mathematical sense, and what documents you need to verify AIS/26AS before filing ITR.",
    categorySlug: "taxes",
    categoryNameEn: "Taxes & ITR",
    tags: ["itr", "tax-regime", "form-16", "salaried"],
    level: "INTERMEDIATE",
    language: "EN",
    pricePaise: 69900,
    isFree: false,
    instructorName: "CA Siddharth Bansal",
    instructorRole: "Chartered Accountant & Educator, Noida",
    instructorBio:
      "Practising CA focused on simplifying income tax compliance for young salaried Indians and freelancers.",
    thumbnailAlt:
      "Salaried professional reviewing annual tax documents on a laptop in natural light",
    outcomes: [
      "Read your salary slip, Form 16 (Part A & B), AIS, and Form 26AS",
      "Run a clean Old vs. New Tax Regime break-even comparison",
      "Understand HRA, standard deduction, 80C, 80D, and NPS deductions",
      "Avoid common ITR filing mistakes and defective return notices",
    ],
    totalDurationMin: 150,
    modules: [
      {
        titleEn: "Module 1: Decoding Your Payslip & Form 16",
        order: 1,
        unlockAfterDays: 0,
        lessons: [
          {
            slug: "ctc-vs-in-hand-salary",
            titleEn: "CTC vs. In-Hand Salary: Where Does the Gap Go?",
            type: "VIDEO",
            order: 1,
            durationMin: 17,
            isFreePreview: true,
            summaryEn:
              "Basic pay, HRA, PF contributions, gratuity, and monthly TDS deductions.",
          },
          {
            slug: "old-vs-new-tax-regime",
            titleEn: "Old vs. New Tax Regime Break-Even Guide",
            type: "ARTICLE",
            order: 2,
            durationMin: 20,
            isFreePreview: false,
            summaryEn:
              "Side-by-side slab math across ₹7L, ₹12L, and ₹18L salary examples.",
          },
        ],
      },
      {
        titleEn: "Module 2: AIS, 26AS & Filing Readiness",
        order: 2,
        unlockAfterDays: 0,
        lessons: [
          {
            slug: "ais-and-26as-reconciliation",
            titleEn: "Checking AIS & Form 26AS Before Filing",
            type: "VIDEO",
            order: 1,
            durationMin: 18,
            isFreePreview: false,
            summaryEn:
              "Verifying bank interest, dividends, and TDS credits so your return matches portal records.",
          },
          {
            slug: "salaried-tax-quiz",
            titleEn: "Tax Regime & Deduction Check",
            type: "QUIZ",
            order: 2,
            durationMin: 12,
            isFreePreview: false,
            summaryEn:
              "Apply tax regime rules on 6 realistic salaried case studies.",
          },
        ],
      },
    ],
  },
  {
    slug: "business-finance-for-msmes",
    titleEn: "Business Finance for MSMEs",
    titleHi: "MSME और छोटे व्यवसायों के लिए वित्तीय प्रबंधन",
    subtitleEn:
      "Master working capital, GST cash-flow timing, and bank-ready financial statements.",
    descriptionEn:
      "Built for shopkeepers, D2C founders, traders, and service MSMEs across India. Learn why profitable businesses still run out of cash, how to separate proprietor drawings from business cash, manage GST input tax credit timing, and maintain clean books for working capital.",
    categorySlug: "msme-finance",
    categoryNameEn: "MSME & Business Finance",
    tags: ["msme", "gst", "working-capital", "cash-flow"],
    level: "INTERMEDIATE",
    language: "EN",
    pricePaise: 99900,
    isFree: false,
    instructorName: "Vikramaditya Joshi",
    instructorRole: "MSME Finance Advisor, Ahmedabad",
    instructorBio:
      "Advises tier-2 and tier-3 manufacturing and retail MSMEs on cash-flow discipline and Udyam readiness.",
    thumbnailAlt:
      "Indian shopkeeper recording daily shop accounts beside a UPI payment counter",
    outcomes: [
      "Separate owner drawings from business accounts cleanly",
      "Track receivables, inventory days, and working-capital cycles",
      "Understand GSTR-1, GSTR-3B, and Input Tax Credit (ITC) cash impact",
      "Prepare clean bank statements, GST returns, and P&L sheets for credit reviews",
    ],
    totalDurationMin: 180,
    modules: [
      {
        titleEn: "Module 1: Profit vs. Cash Flow in Small Business",
        order: 1,
        unlockAfterDays: 0,
        lessons: [
          {
            slug: "profit-is-not-cash",
            titleEn: "Why Profitable Shops Still Face Cash Crunches",
            type: "VIDEO",
            order: 1,
            durationMin: 20,
            isFreePreview: true,
            summaryEn:
              "Understanding credit sales (udhaar), inventory lock-up, and supplier terms.",
          },
          {
            slug: "separating-personal-business-money",
            titleEn: "The Owner Salary Rule: Clean Current Accounts",
            type: "ARTICLE",
            order: 2,
            durationMin: 15,
            isFreePreview: false,
            summaryEn:
              "Why mixing household UPI spends with business accounts hurts credit underwriting.",
          },
        ],
      },
      {
        titleEn: "Module 2: GST Cash Flow & Bank Readiness",
        order: 2,
        unlockAfterDays: 0,
        lessons: [
          {
            slug: "gst-itc-timing-basics",
            titleEn: "Managing GST Output vs. Input Tax Credit Cash Flow",
            type: "VIDEO",
            order: 1,
            durationMin: 22,
            isFreePreview: false,
            summaryEn:
              "Preventing GST penalties and blocked ITC when vendors delay filings.",
          },
          {
            slug: "msme-cashflow-template",
            titleEn: "Weekly MSME Cash-Flow Tracker Template",
            type: "PDF",
            order: 2,
            durationMin: 15,
            isFreePreview: false,
            summaryEn:
              "Simple weekly cash-in / cash-out sheet in rupees.",
          },
        ],
      },
    ],
  },
  {
    slug: "insurance-made-simple",
    titleEn: "Insurance Made Simple",
    titleHi: "बीमा की सरल और सही समझ",
    subtitleEn:
      "Understand term life, health cover, exclusions, and claim readiness without sales pressure.",
    descriptionEn:
      "Insurance protects your household savings from medical shocks and income loss. Learn the clear difference between pure term life insurance and bundled investment policies, how to check room-rent limits and waiting periods in health insurance, and how to keep nominee & claim paperwork ready.",
    categorySlug: "insurance",
    categoryNameEn: "Insurance",
    tags: ["term-insurance", "health-insurance", "claims", "protection"],
    level: "BEGINNER",
    language: "EN",
    pricePaise: 0,
    isFree: true,
    instructorName: "Ananya Deshmukh",
    instructorRole: "Financial Educator, Mumbai",
    instructorBio:
      "11 years teaching household cash-flow and savings literacy workshops across Maharashtra and Gujarat.",
    thumbnailAlt:
      "Indian family seated together in a living room discussing household protection plans",
    outcomes: [
      "Separate protection (pure term) from savings/investment policies",
      "Evaluate health policies: sum insured, room rent caps, co-pay, and waiting periods",
      "Understand corporate group cover vs. personal retail health policies",
      "Organize nominee details and hospital claim documents for family peace of mind",
    ],
    totalDurationMin: 105,
    modules: [
      {
        titleEn: "Module 1: Health & Term Insurance Fundamentals",
        order: 1,
        unlockAfterDays: 0,
        lessons: [
          {
            slug: "why-insurance-comes-before-investing",
            titleEn: "Why Protection Comes Before Investing",
            type: "VIDEO",
            order: 1,
            durationMin: 15,
            isFreePreview: true,
            summaryEn:
              "How one unplanned hospital bill can erase years of disciplined saving.",
          },
          {
            slug: "health-policy-fine-print",
            titleEn: "5 Clauses to Check in Any Health Insurance Policy",
            type: "ARTICLE",
            order: 2,
            durationMin: 16,
            isFreePreview: true,
            summaryEn:
              "Room rent sub-limits, disease-wise caps, PED waiting periods, and restoration.",
          },
        ],
      },
      {
        titleEn: "Module 2: Term Life & Claim Readiness",
        order: 2,
        unlockAfterDays: 0,
        lessons: [
          {
            slug: "pure-term-vs-bundled-policies",
            titleEn: "Pure Term Cover vs. Bundled Policies Explained",
            type: "VIDEO",
            order: 1,
            durationMin: 18,
            isFreePreview: false,
            summaryEn:
              "Comparing coverage per rupee and understanding honest medical disclosures.",
          },
          {
            slug: "family-claim-folder-checklist",
            titleEn: "Family Claim Readiness Checklist",
            type: "PDF",
            order: 2,
            durationMin: 10,
            isFreePreview: false,
            summaryEn:
              "One-page sheet for nominees, policy numbers, and TPA contacts.",
          },
        ],
      },
    ],
  },
];

export const SEED_LIVE_CLASSES: CatalogLiveClass[] = [
  {
    slug: "cibil-report-live-walkthrough",
    titleEn: "Live Walkthrough: Reading Your CIBIL Report Line by Line",
    description:
      "Bring your questions on credit utilization, closed loans, and fixing bureau mismatches using official channels.",
    hostName: "Raghavendra Nair",
    hostRole: "Former Retail Credit Analyst",
    startsAtIso: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    durationMin: 60,
    capacity: 150,
    isFree: true,
    pricePaise: 0,
    topicTag: "Credit & Loans",
  },
  {
    slug: "old-vs-new-tax-regime-qa",
    titleEn: "Salaried Tax Q&A: Old vs. New Regime with Real Payslips",
    description:
      "Walk through HRA, standard deduction, NPS, and AIS checks with practical rupee calculations.",
    hostName: "CA Siddharth Bansal",
    hostRole: "Chartered Accountant",
    startsAtIso: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString(),
    durationMin: 75,
    capacity: 120,
    isFree: true,
    pricePaise: 0,
    topicTag: "Taxes & ITR",
  },
  {
    slug: "msme-working-capital-clinic",
    titleEn: "MSME Cash-Flow Clinic: Managing Udhaar, GST & Bank Statements",
    description:
      "Practical session for shopkeepers and small business owners on keeping business accounts clean and cash-positive.",
    hostName: "Vikramaditya Joshi",
    hostRole: "MSME Finance Advisor",
    startsAtIso: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
    durationMin: 60,
    capacity: 100,
    isFree: false,
    pricePaise: 19900,
    topicTag: "MSME Finance",
  },
];

export const SEED_INSTRUCTORS: CatalogInstructor[] = [
  {
    name: "Ananya Deshmukh",
    role: "Financial Educator",
    city: "Mumbai",
    specialty: "Household Budgeting & Insurance",
    bio: "11 years running community money-literacy workshops for students, families, and first-time earners across western India.",
    coursesCount: 2,
  },
  {
    name: "Raghavendra Nair",
    role: "Former Retail Credit Analyst",
    city: "Bengaluru",
    specialty: "Credit Scores & Retail Loans",
    bio: "Analyzed over 15,000 retail loan files before dedicating his work to helping borrowers read fine print and avoid high-cost traps.",
    coursesCount: 1,
  },
  {
    name: "Meera Kulkarni",
    role: "Curriculum Lead",
    city: "Pune",
    specialty: "Long-Term Saving & Investing Basics",
    bio: "Focuses on inflation math, EPF/PPF clarity, and helping beginners evaluate mutual fund factsheets objectively.",
    coursesCount: 1,
  },
  {
    name: "CA Siddharth Bansal",
    role: "Chartered Accountant & Educator",
    city: "Noida",
    specialty: "Salaried Income Tax & ITR",
    bio: "Helps salaried professionals and independent earners understand Form 16, AIS reconciliation, and regime choices.",
    coursesCount: 1,
  },
  {
    name: "Vikramaditya Joshi",
    role: "MSME Finance Advisor",
    city: "Ahmedabad",
    specialty: "MSME Working Capital & GST",
    bio: "Advises small manufacturers, wholesalers, and retail merchants on separating personal and business cash flow.",
    coursesCount: 1,
  },
];

export const SEED_FAQS = [
  {
    question: "Does Usool School recommend specific stocks, funds, or loans?",
    answer:
      "No. Usool School provides financial education only — not investment, tax, or legal advice. We teach you how to read factsheets, loan Key Fact Statements, and tax rules so you can make informed decisions.",
  },
  {
    question: "Are the courses available in Hindi as well as English?",
    answer:
      "Every course includes Indian rupee examples, plain language, and bilingual metadata. Full Hindi UI and Hindi course tracks are built into our data model and roll out across the platform.",
  },
  {
    question: "How much do courses cost, and are any free?",
    answer:
      "Foundational courses like Money Basics for Everyday Life and Insurance Made Simple are completely free. Paid courses start at ₹499 (inclusive of applicable GST details at checkout) with GST invoices.",
  },
  {
    question: "How do I sign up or log in?",
    answer:
      "You sign in with your email address using a 6-digit one-time passcode (OTP) — no passwords to remember. New learners complete a short 4-step onboarding to get tailored course recommendations.",
  },
  {
    question: "Do I get a certificate after finishing a course?",
    answer:
      "Yes. Once you complete the lessons and pass the course check, you receive a downloadable PDF certificate carrying Usool School and Powered by F2 Fintech branding with a public verification link.",
  },
] as const;

export function formatRupeesFromPaise(pricePaise: number): string {
  if (pricePaise <= 0) return "Free";
  const rupees = pricePaise / 100;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: rupees % 1 === 0 ? 0 : 2,
  }).format(rupees);
}
