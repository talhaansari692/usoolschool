import type { CourseLevel, IModuleItem } from "@/lib/db/models/course";
import type { CategoryIcon, CategoryType } from "@/lib/db/models/category";

export interface CatalogCategory {
  slug: string;
  nameEn: string;
  nameHi?: string;
  type: CategoryType;
  typeLabel?: string;
  description: string;
  iconName: CategoryIcon;
  order: number;
  isActive: boolean;
}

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

export function toPublicCourse(course: CatalogCourse): CatalogCourse {
  return {
    ...course,
    modules: course.modules.map((module) => ({
      ...module,
      lessons: module.lessons.map((lesson) => lesson.isFreePreview ? lesson : {
        ...lesson,
        videoUrl: undefined,
        articleBody: undefined,
      }),
    })),
  };
}

export const SEED_CATEGORIES: CatalogCategory[] = [
  {
    slug: "home-repairs-maintenance",
    nameEn: "Home Repairs & Maintenance",
    nameHi: "घर की मरम्मत और रखरखाव",
    type: "TRADES",
    typeLabel: "Home & DIY",
    description: "Fix leaking taps, doors, switchboards, wall painting, and everyday home upkeep.",
    iconName: "Wrench",
    order: 1,
    isActive: true,
  },
  {
    slug: "food-cooking",
    nameEn: "Food & Cooking",
    nameHi: "खाना पकाना और पाक कला",
    type: "LIFESTYLE",
    typeLabel: "Culinary Skills",
    description: "Master crispy samosas, bakery basics, street-style recipes, and home kitchen skills.",
    iconName: "Utensils",
    order: 2,
    isActive: true,
  },
  {
    slug: "business-startups",
    nameEn: "Business & Entrepreneurship",
    nameHi: "बिज़नेस और उद्यमिता",
    type: "BUSINESS",
    typeLabel: "Entrepreneurship",
    description: "Start a local shop or startup, manage cash flow, GST, and grow sales practically.",
    iconName: "Briefcase",
    order: 3,
    isActive: true,
  },
  {
    slug: "banking-finance",
    nameEn: "Banking & Finance",
    nameHi: "बैंकिंग और वित्त",
    type: "FINANCE",
    typeLabel: "Banking & Money",
    description: "Understand loan applications, bank accounts, UPI safety, savings, and credit scores.",
    iconName: "Landmark",
    order: 4,
    isActive: true,
  },
  {
    slug: "arts-creativity",
    nameEn: "Arts & Creativity",
    nameHi: "कला और रचनात्मकता",
    type: "CREATIVE",
    typeLabel: "Creative Arts",
    description: "Illustration, mobile photography, hand lettering, craft making, and visual storytelling.",
    iconName: "Palette",
    order: 5,
    isActive: true,
  },
  {
    slug: "career-tech-skills",
    nameEn: "Technology & Digital Skills",
    nameHi: "टेक्नोलॉजी और डिजिटल कौशल",
    type: "SKILLS",
    typeLabel: "Digital & Tech",
    description: "Excel for everyday work, building business websites, AI workflows, and digital marketing.",
    iconName: "Code",
    order: 6,
    isActive: true,
  },
  {
    slug: "beauty-lifestyle",
    nameEn: "Beauty & Lifestyle",
    nameHi: "सौंदर्य और जीवनशैली",
    type: "LIFESTYLE",
    typeLabel: "Beauty & Grooming",
    description: "Practical skincare routines, salon styling fundamentals, tailoring, and daily self-care.",
    iconName: "Sparkles",
    order: 7,
    isActive: true,
  },
  {
    slug: "construction-trades",
    nameEn: "Construction & Skilled Trades",
    nameHi: "निर्माण और कुशल ट्रेड",
    type: "TRADES",
    typeLabel: "Skilled Trades",
    description: "Carpentry, furniture building, safe electrical wiring, tiling, and masonry basics.",
    iconName: "Hammer",
    order: 8,
    isActive: true,
  },
  {
    slug: "agriculture-gardening",
    nameEn: "Agriculture & Gardening",
    nameHi: "कृषि और बागवानी",
    type: "LIFESTYLE",
    typeLabel: "Grow & Farm",
    description: "Kitchen terrace gardening, organic composting, soil health, and modern farming tips.",
    iconName: "Sprout",
    order: 9,
    isActive: true,
  },
  {
    slug: "automotive-mechanics",
    nameEn: "Automotive & Mechanics",
    nameHi: "ऑटोमोटिव और मैकेनिक्स",
    type: "TRADES",
    typeLabel: "Mechanics",
    description: "Two-wheeler servicing, car maintenance checks, puncture repair, and engine diagnostics.",
    iconName: "Car",
    order: 10,
    isActive: true,
  },
  {
    slug: "communication-personal-skills",
    nameEn: "Communication & Personal Skills",
    nameHi: "संवाद और व्यक्तिगत कौशल",
    type: "PERSONAL",
    typeLabel: "Soft Skills",
    description: "Public speaking, customer handling, negotiation, confidence, and everyday workplace fluency.",
    iconName: "MessageSquare",
    order: 11,
    isActive: true,
  },
  {
    slug: "health-fitness",
    nameEn: "Health & Fitness",
    nameHi: "स्वास्थ्य और फिटनेस",
    type: "LIFESTYLE",
    typeLabel: "Wellness",
    description: "Practical home workouts, posture care, balanced Indian nutrition, and daily mobility.",
    iconName: "HeartPulse",
    order: 12,
    isActive: true,
  },
  {
    slug: "academics-foundations",
    nameEn: "Academics & Foundations",
    nameHi: "अकादमिक और अध्ययन कौशल",
    type: "ACADEMICS",
    typeLabel: "Academic Learning",
    description: "Structured concept clarity, active recall, and exam readiness.",
    iconName: "GraduationCap",
    order: 13,
    isActive: true,
  },
  {
    slug: "budgeting-saving",
    nameEn: "Budgeting & Saving",
    nameHi: "बजट और बचत",
    type: "FINANCE",
    typeLabel: "Personal Finance",
    description: "Practical household cash flow, UPI habits, and emergency reserves.",
    iconName: "DollarSign",
    order: 14,
    isActive: true,
  },
  {
    slug: "credit-loans",
    nameEn: "Credit & Loans",
    nameHi: "क्रेडिट स्कोर और लोन",
    type: "FINANCE",
    typeLabel: "Personal Finance",
    description: "CIBIL fundamentals, EMI math, and loan Key Fact Statements.",
    iconName: "Layers",
    order: 15,
    isActive: true,
  },
  {
    slug: "investing-basics",
    nameEn: "Investing Basics",
    nameHi: "निवेश के मूल सिद्धांत",
    type: "FINANCE",
    typeLabel: "Personal Finance",
    description: "Inflation, compounding, EPF/PPF, and mutual fund factsheets.",
    iconName: "Sparkles",
    order: 16,
    isActive: true,
  },
  {
    slug: "taxes-compliance",
    nameEn: "Taxes & Compliance",
    nameHi: "टैक्स और रिटर्न",
    type: "FINANCE",
    typeLabel: "Compliance",
    description: "Form 16, AIS reconciliation, and Old vs. New tax regimes.",
    iconName: "Code",
    order: 17,
    isActive: true,
  },
  {
    slug: "insurance-protection",
    nameEn: "Insurance & Protection",
    nameHi: "बीमा और सुरक्षा",
    type: "FINANCE",
    typeLabel: "Risk Protection",
    description: "Term life cover and family health insurance fine print.",
    iconName: "BookOpen",
    order: 18,
    isActive: true,
  },
];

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
  slug: string;
  name: string;
  role: string;
  city: string;
  specialty: string;
  categorySlug: string;
  photoUrl?: string;
  bio: string;
  coursesCount: number;
  rating: number;
  order: number;
  isActive: boolean;
}

export const SEED_COURSES: CatalogCourse[] = [
  {
    slug: "how-to-fix-a-leaking-tap",
    titleEn: "How to Fix a Leaking Tap",
    titleHi: "टपकते नल को ठीक करना सीखें",
    subtitleEn:
      "Replace a worn washer or ceramic cartridge in 5 minutes using basic household tools.",
    descriptionEn:
      "Stop wasting water and calling a plumber for a simple drip. Master plumber Rajesh Mistri demonstrates shut-off valve checks, washer sizing, Teflon tape sealing, and reassembly step-by-step.",
    categorySlug: "home-repairs-maintenance",
    categoryNameEn: "Home Repairs & Maintenance",
    tags: ["plumbing", "tap", "leaking tap", "home repair", "diy"],
    level: "BEGINNER",
    language: "EN",
    pricePaise: 0,
    isFree: true,
    instructorName: "Rajesh Mistri",
    instructorRole: "Master Plumber & Home Repair Specialist, Jaipur",
    instructorBio:
      "18+ years fixing residential plumbing across Jaipur, helping homeowners handle everyday repairs safely.",
    thumbnailAlt: "Hands repairing a kitchen plumbing tap with a wrench",
    outcomes: [
      "Identify whether a tap needs a rubber washer or a ceramic spindle cartridge",
      "Shut off water supply cleanly and disassemble taps without scratching chrome",
      "Seal threaded joints with PTFE tape so drips never return",
    ],
    totalDurationMin: 12,
    modules: [
      {
        titleEn: "Module 1: Step-by-Step Tap Repair",
        order: 1,
        unlockAfterDays: 0,
        lessons: [
          {
            slug: "tools-and-water-shutoff",
            titleEn: "Tools Needed & Safely Turning Off Water Supply",
            type: "VIDEO",
            order: 1,
            durationMin: 5,
            isFreePreview: true,
            summaryEn: "Adjustable spanner, screwdriver, and locating the angle valve.",
          },
          {
            slug: "replacing-washer-and-cartridge",
            titleEn: "Replacing the Washer or Ceramic Cartridge",
            type: "VIDEO",
            order: 2,
            durationMin: 7,
            isFreePreview: true,
            summaryEn: "Live close-up demonstration of reassembly and leak testing.",
          },
        ],
      },
    ],
  },
  {
    slug: "how-to-make-restaurant-style-samosas",
    titleEn: "How to Make Restaurant-Style Samosas",
    titleHi: "हलवाई जैसे खस्ता समोसे बनाना सीखें",
    subtitleEn:
      "Get flaky, blister-free golden pastry and perfectly spiced potato filling every single time.",
    descriptionEn:
      "Chef Harpreet Singh shares real halwai kitchen secrets: exact maida-to-ghee moyan ratio, resting time, folding cones so they never open in oil, and low-heat frying temperatures.",
    categorySlug: "food-cooking",
    categoryNameEn: "Food & Cooking",
    tags: ["cooking", "samosa", "snacks", "halwai", "food"],
    level: "BEGINNER",
    language: "EN",
    pricePaise: 0,
    isFree: true,
    instructorName: "Chef Harpreet Singh",
    instructorRole: "Commercial Kitchen Chef & Culinary Trainer, Amritsar",
    instructorBio:
      "20 years running North Indian kitchens and teaching practical street-food craft.",
    thumbnailAlt: "Golden crispy samosas arranged on a plate",
    outcomes: [
      "Knead stiff pastry dough with the right ghee moyan ratio",
      "Balance roasted spices for authentic Punjabi potato-pea masala",
      "Fry on low-to-medium heat for crisp shells without oiliness",
    ],
    totalDurationMin: 16,
    modules: [
      {
        titleEn: "Module 1: Dough, Masala & Frying Mastery",
        order: 1,
        unlockAfterDays: 0,
        lessons: [
          {
            slug: "moyan-dough-and-filling",
            titleEn: "Kneading Khasta Dough & Spiced Potato Filling",
            type: "VIDEO",
            order: 1,
            durationMin: 8,
            isFreePreview: true,
            summaryEn: "Exact ratios and moisture control for crisp shells.",
          },
          {
            slug: "cone-folding-and-frying",
            titleEn: "Cone Folding & Slow-Heat Frying Technique",
            type: "VIDEO",
            order: 2,
            durationMin: 8,
            isFreePreview: true,
            summaryEn: "Sealing edges cleanly and controlling oil temperature.",
          },
        ],
      },
    ],
  },
  {
    slug: "how-to-paint-a-wall-like-a-professional",
    titleEn: "How to Paint a Wall Like a Professional",
    titleHi: "प्रोफेशनल तरीके से दीवार पेंट करना सीखें",
    subtitleEn:
      "Surface scraping, wall putty, primer coats, and streak-free roller strokes demonstrated live.",
    descriptionEn:
      "Avoid patchy walls and wasted paint. Learn surface prep, filling hairline cracks with putty, cutting sharp edges with masking tape, and rolling clean coats.",
    categorySlug: "home-repairs-maintenance",
    categoryNameEn: "Home Repairs & Maintenance",
    tags: ["painting", "wall", "putty", "home repair", "diy"],
    level: "BEGINNER",
    language: "EN",
    pricePaise: 19900,
    isFree: false,
    instructorName: "Rajesh Mistri",
    instructorRole: "Master Plumber & Home Repair Specialist, Jaipur",
    instructorBio:
      "18+ years in residential maintenance, helping homeowners handle everyday repairs safely.",
    thumbnailAlt: "Painter rolling smooth paint onto an interior wall",
    outcomes: [
      "Prepare damp or flaking walls using putty and sandpaper",
      "Apply primer and two emulsion coats without roller marks",
      "Cut sharp ceiling edges without messy drips",
    ],
    totalDurationMin: 18,
    modules: [
      {
        titleEn: "Module 1: Prep, Putty & Clean Finish",
        order: 1,
        unlockAfterDays: 0,
        lessons: [
          {
            slug: "wall-prep-and-putty",
            titleEn: "Scraping, Crack Filling & Sanding",
            type: "VIDEO",
            order: 1,
            durationMin: 8,
            isFreePreview: true,
            summaryEn: "Creating a smooth base before primer.",
          },
          {
            slug: "roller-technique-and-edging",
            titleEn: "Primer & Two-Coat Roller Technique",
            type: "VIDEO",
            order: 2,
            durationMin: 10,
            isFreePreview: false,
            summaryEn: "Preventing lap marks and achieving even sheen.",
          },
        ],
      },
    ],
  },
  {
    slug: "how-to-change-a-switchboard-safely",
    titleEn: "How to Change a Switchboard Safely",
    titleHi: "सुरक्षित तरीके से स्विचबोर्ड बदलना सीखें",
    subtitleEn:
      "MCB isolation, phase-neutral testing, earthing checks, and modular switch wiring.",
    descriptionEn:
      "Certified electrician Suresh Verma walks through electrical safety rules first, then shows how to test live wires, wire a modular socket + regulator cleanly, and test earth continuity.",
    categorySlug: "construction-trades",
    categoryNameEn: "Construction & Skilled Trades",
    tags: ["electrician", "switchboard", "wiring", "safety", "trades"],
    level: "INTERMEDIATE",
    language: "EN",
    pricePaise: 29900,
    isFree: false,
    instructorName: "Suresh Verma",
    instructorRole: "Licensed Electrician & Safety Trainer, Lucknow",
    instructorBio:
      "15 years in residential and commercial electrical installations with strict safety-first training.",
    thumbnailAlt: "Electrician inspecting a modular wall switchboard",
    outcomes: [
      "Isolate circuits at the distribution box and verify zero voltage with a tester",
      "Identify phase, neutral, and green earth conductors reliably",
      "Wire switches, 6A sockets, and fan regulators cleanly without loose terminals",
    ],
    totalDurationMin: 22,
    modules: [
      {
        titleEn: "Module 1: Electrical Safety & Modular Wiring",
        order: 1,
        unlockAfterDays: 0,
        lessons: [
          {
            slug: "mcb-isolation-and-tester-checks",
            titleEn: "MCB Isolation & Live-Wire Safety Checks",
            type: "VIDEO",
            order: 1,
            durationMin: 10,
            isFreePreview: true,
            summaryEn: "Mandatory safety checks before touching any terminal.",
          },
          {
            slug: "wiring-modular-switches-and-socket",
            titleEn: "Wiring Switches, Socket & Fan Regulator",
            type: "VIDEO",
            order: 2,
            durationMin: 12,
            isFreePreview: false,
            summaryEn: "Clean looping, earthing, and final load test.",
          },
        ],
      },
    ],
  },
  {
    slug: "how-to-create-your-first-business-website",
    titleEn: "How to Create Your First Business Website",
    titleHi: "अपने बिज़नेस की पहली वेबसाइट बनाना सीखें",
    subtitleEn:
      "Plan pages, buy a domain, publish a fast mobile-friendly site, and connect WhatsApp inquiries.",
    descriptionEn:
      "Built for shopkeepers, freelancers, and local service providers who want real customer leads online without getting lost in complex code.",
    categorySlug: "career-tech-skills",
    categoryNameEn: "Technology & Digital Skills",
    tags: ["website", "business website", "digital marketing", "tech", "freelance"],
    level: "BEGINNER",
    language: "EN",
    pricePaise: 49900,
    isFree: false,
    instructorName: "Meera Kulkarni",
    instructorRole: "Curriculum & Digital Skills Lead, Pune",
    instructorBio:
      "10+ years helping small businesses and graduates ship practical digital tools.",
    thumbnailAlt: "Laptop showing a clean local business website layout",
    outcomes: [
      "Structure a high-converting homepage with services, trust proof, and contact CTA",
      "Connect a custom domain and SSL certificate in under an hour",
      "Embed WhatsApp inquiry buttons and Google Maps for local customers",
    ],
    totalDurationMin: 30,
    modules: [
      {
        titleEn: "Module 1: Domain, Layout & Launch",
        order: 1,
        unlockAfterDays: 0,
        lessons: [
          {
            slug: "domain-and-page-structure",
            titleEn: "Choosing a Domain & Planning Key Pages",
            type: "VIDEO",
            order: 1,
            durationMin: 14,
            isFreePreview: true,
            summaryEn: "What customers look for in the first 10 seconds.",
          },
          {
            slug: "publishing-and-whatsapp-leads",
            titleEn: "Going Live & Connecting WhatsApp Inquiries",
            type: "VIDEO",
            order: 2,
            durationMin: 16,
            isFreePreview: false,
            summaryEn: "Testing mobile layout, speed, and Google listing link.",
          },
        ],
      },
    ],
  },
  {
    slug: "how-to-understand-a-loan-application",
    titleEn: "How to Understand a Loan Application",
    titleHi: "लोन आवेदन और शर्तों को समझना सीखें",
    subtitleEn:
      "Read APR, processing fees, Key Fact Statements, and prepayment clauses before signing.",
    descriptionEn:
      "Former retail credit analyst Raghavendra Nair walks through an actual bank loan application form line by line so you never miss hidden charges.",
    categorySlug: "banking-finance",
    categoryNameEn: "Banking & Finance",
    tags: ["banking", "loan", "application", "finance", "emi"],
    level: "BEGINNER",
    language: "EN",
    pricePaise: 0,
    isFree: true,
    instructorName: "Raghavendra Nair",
    instructorRole: "Former Retail Credit Analyst, Bengaluru",
    instructorBio:
      "Reviewed 15,000+ retail loan applications and now teaches everyday banking clarity.",
    thumbnailAlt: "Bank loan Key Fact Statement document with checklist",
    outcomes: [
      "Spot processing fees, insurance add-ons, and effective APR on any loan sheet",
      "Prepare clean bank statements and KYC documents before applying",
      "Compare fixed vs. floating interest rate clauses confidently",
    ],
    totalDurationMin: 14,
    modules: [
      {
        titleEn: "Module 1: Reading Every Clause Clearly",
        order: 1,
        unlockAfterDays: 0,
        lessons: [
          {
            slug: "reading-key-fact-statement",
            titleEn: "Reading the Key Fact Statement (KFS) Line by Line",
            type: "VIDEO",
            order: 1,
            durationMin: 14,
            isFreePreview: true,
            summaryEn: "Understanding total repayment cost before you sign.",
          },
        ],
      },
    ],
  },
  {
    slug: "mobile-photography-tips",
    titleEn: "Mobile Photography Tips",
    titleHi: "मोबाइल से प्रोफेशनल फोटोग्राफी सीखें",
    subtitleEn:
      "Master natural window lighting, framing, and quick phone edits for crisp product & travel shots.",
    descriptionEn:
      "Capture crisp, vibrant photos with any smartphone — no DSLR required. Learn grid composition, exposure lock, and clean framing.",
    categorySlug: "arts-creativity",
    categoryNameEn: "Arts & Creativity",
    tags: ["photography", "mobile photography", "camera", "content", "arts"],
    level: "BEGINNER",
    language: "EN",
    pricePaise: 0,
    isFree: true,
    instructorName: "Meera Kulkarni",
    instructorRole: "Visual Storyteller & Skills Lead, Pune",
    instructorBio:
      "Teaches practical mobile photography and creator workflows for everyday learners and small businesses.",
    thumbnailAlt: "Hands holding a smartphone framing a scenic photo",
    outcomes: [
      "Frame balanced shots with rule-of-thirds and leading lines",
      "Lock focus and exposure for sharp portraits and product shots",
      "Use natural window light to avoid harsh shadows",
    ],
    totalDurationMin: 6,
    modules: [
      {
        titleEn: "Module 1: Framing & Natural Light",
        order: 1,
        unlockAfterDays: 0,
        lessons: [
          {
            slug: "composition-and-exposure-lock",
            titleEn: "Composition & Exposure Lock on Any Phone",
            type: "VIDEO",
            order: 1,
            durationMin: 6,
            isFreePreview: true,
            summaryEn: "Instant framing and lighting rules demonstrated outdoors.",
          },
        ],
      },
    ],
  },
  {
    slug: "workplace-communication-and-excel",
    titleEn: "Workplace Communication & Excel Essentials",
    titleHi: "कार्यस्थल संवाद और एक्सेल की बुनियाद",
    subtitleEn:
      "Write crisp emails, present ideas clearly, and use practical spreadsheet formulas for everyday work.",
    descriptionEn:
      "Designed for college graduates and early-career professionals across India. Learn clear written communication, structured meeting updates, and essential Excel/Google Sheets formulas without getting lost in heavy theory.",
    categorySlug: "career-tech-skills",
    categoryNameEn: "Career & Tech Skills",
    tags: ["excel", "communication", "career", "productivity", "workplace"],
    level: "BEGINNER",
    language: "EN",
    pricePaise: 0,
    isFree: true,
    instructorName: "Meera Kulkarni",
    instructorRole: "Curriculum & Skills Lead, Pune",
    instructorBio:
      "10+ years designing practical workplace readiness and structured problem-solving programs for Indian students and professionals.",
    thumbnailAlt: "Students and professionals practicing communication and Excel skills",
    outcomes: [
      "Structure clear workplace emails and 2-minute project updates",
      "Use SUMIFS, XLOOKUP/VLOOKUP, and pivot summaries confidently",
      "Turn raw tables into clean weekly reports",
      "Communicate numbers and decisions simply to managers and clients",
    ],
    totalDurationMin: 110,
    modules: [
      {
        titleEn: "Module 1: Clear Workplace Writing & Updates",
        order: 1,
        unlockAfterDays: 0,
        lessons: [
          {
            slug: "structured-emails-and-updates",
            titleEn: "Writing Emails People Read in 30 Seconds",
            type: "VIDEO",
            order: 1,
            durationMin: 14,
            isFreePreview: true,
            summaryEn:
              "Use the Context-Action-Deadline pattern to make every email and Slack update clear.",
            videoUrl: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
          },
          {
            slug: "everyday-excel-formulas",
            titleEn: "5 Excel Formulas Used in 80% of Office Work",
            type: "VIDEO",
            order: 2,
            durationMin: 22,
            isFreePreview: true,
            summaryEn:
              "Hands-on walkthrough of SUMIFS, COUNTIFS, IF, XLOOKUP, and clean data formatting.",
            videoUrl: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
          },
        ],
      },
      {
        titleEn: "Module 2: Clean Reporting & Checklists",
        order: 2,
        unlockAfterDays: 0,
        lessons: [
          {
            slug: "pivot-table-basics",
            titleEn: "Pivot Summaries & Weekly Trackers",
            type: "ARTICLE",
            order: 1,
            durationMin: 16,
            isFreePreview: false,
            summaryEn:
              "Build reusable weekly dashboards and check your formulas against common errors.",
            articleBody:
              "Start every tracker with one clean raw-data sheet (one header row, no merged cells). Use formatted tables and Pivot summaries for reporting instead of editing totals manually.",
          },
        ],
      },
    ],
  },
  {
    slug: "ai-productivity-for-students-and-teams",
    titleEn: "Practical AI & Digital Productivity",
    titleHi: "छात्रों और टीमों के लिए व्यावहारिक एआई उत्पादकता",
    subtitleEn:
      "Use AI assistants, structured prompts, and note systems responsibly for faster learning and work.",
    descriptionEn:
      "Cut through hype and learn practical workflows for summarizing research, drafting structured outlines, checking facts, and automating repetitive office tasks without losing critical thinking.",
    categorySlug: "career-tech-skills",
    categoryNameEn: "Career & Tech Skills",
    tags: ["ai", "productivity", "technology", "study", "automation"],
    level: "INTERMEDIATE",
    language: "EN",
    pricePaise: 49900,
    isFree: false,
    instructorName: "Meera Kulkarni",
    instructorRole: "Curriculum & Skills Lead, Pune",
    instructorBio:
      "Focuses on structured thinking, digital workflows, and practical upskilling for Indian learners.",
    thumbnailAlt: "Professionals using modern digital productivity workflows",
    outcomes: [
      "Write clear, repeatable prompts with role, context, and constraints",
      "Verify AI outputs cleanly against primary sources",
      "Build personal knowledge notes and study summaries faster",
      "Avoid common privacy and accuracy mistakes with AI tools",
    ],
    totalDurationMin: 130,
    modules: [
      {
        titleEn: "Module 1: Structured Prompting & Verification",
        order: 1,
        unlockAfterDays: 0,
        lessons: [
          {
            slug: "prompt-structure-basics",
            titleEn: "The 4-Part Prompt Framework",
            type: "VIDEO",
            order: 1,
            durationMin: 18,
            isFreePreview: true,
            summaryEn:
              "How goal, audience, constraints, and examples dramatically improve AI outputs.",
            videoUrl: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
          },
          {
            slug: "fact-checking-ai-drafts",
            titleEn: "Fact-Checking & Data Privacy Checklist",
            type: "QUIZ",
            order: 2,
            durationMin: 15,
            isFreePreview: false,
            summaryEn:
              "Spot hallucinations and keep sensitive company or personal data safe.",
          },
        ],
      },
    ],
  },
  {
    slug: "concept-clarity-study-systems",
    titleEn: "Smart Study Systems & Concept Mastery",
    titleHi: "स्मार्ट अध्ययन प्रणाली और कॉन्सेप्ट क्लैरिटी",
    subtitleEn:
      "Learn active recall, spaced repetition, and note-taking methods to master any tough subject.",
    descriptionEn:
      "Stop re-reading textbooks passively. Built for school, college, and competitive exam learners who want long-term understanding instead of last-minute cramming.",
    categorySlug: "academics-foundations",
    categoryNameEn: "Academics & Foundations",
    tags: ["academics", "study skills", "exams", "memory", "students"],
    level: "BEGINNER",
    language: "EN",
    pricePaise: 0,
    isFree: true,
    instructorName: "Ananya Deshmukh",
    instructorRole: "Lead Educator, Mumbai",
    instructorBio:
      "11 years mentoring students and young learners across India on practical learning habits.",
    thumbnailAlt: "Indian students practicing active recall and study planning",
    outcomes: [
      "Replace passive highlighting with active recall prompts",
      "Plan weekly revision cycles using spaced repetition",
      "Break complex chapters into simple 1-page concept maps",
      "Manage exam anxiety with structured mock-review routines",
    ],
    totalDurationMin: 95,
    modules: [
      {
        titleEn: "Module 1: Active Learning Foundations",
        order: 1,
        unlockAfterDays: 0,
        lessons: [
          {
            slug: "why-re-reading-fails",
            titleEn: "Why Re-reading Fails & Active Recall Works",
            type: "VIDEO",
            order: 1,
            durationMin: 14,
            isFreePreview: true,
            summaryEn:
              "A practical demonstration of retrieval practice you can start using today.",
            videoUrl: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
          },
          {
            slug: "weekly-revision-planner",
            titleEn: "Designing Your 1-3-7 Day Revision Loop",
            type: "PDF",
            order: 2,
            durationMin: 15,
            isFreePreview: false,
            summaryEn:
              "Simple revision calendar template for board exams, university modules, and certifications.",
          },
        ],
      },
    ],
  },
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
    slug: "meera-kulkarni",
    name: "Meera Kulkarni",
    role: "Curriculum & AI Productivity Lead",
    city: "Pune",
    specialty: "Career Skills & AI Workflows",
    categorySlug: "career-tech-skills",
    bio: "10+ years designing workplace communication, spreadsheet automation, and practical AI fluency programs for graduates and teams.",
    photoUrl: "https://randomuser.me/api/portraits/women/44.jpg",
    coursesCount: 3,
    rating: 4.9,
    order: 1,
    isActive: true,
  },
  {
    slug: "ananya-deshmukh",
    name: "Ananya Deshmukh",
    role: "Lead Educator & Learning Coach",
    city: "Mumbai",
    specialty: "Study Systems & Foundations",
    categorySlug: "academics-foundations",
    bio: "11 years mentoring students and first-time earners across India on active recall, structured learning habits, and everyday money basics.",
    photoUrl: "https://randomuser.me/api/portraits/women/68.jpg",
    coursesCount: 3,
    rating: 4.9,
    order: 2,
    isActive: true,
  },
  {
    slug: "vikramaditya-joshi",
    name: "Vikramaditya Joshi",
    role: "MSME Operations & Finance Mentor",
    city: "Ahmedabad",
    specialty: "Business Growth & Cash Flow",
    categorySlug: "business-startups",
    bio: "Advises small manufacturers, retail owners, and startup founders on clean accounting, working capital, and GST readiness.",
    photoUrl: "https://randomuser.me/api/portraits/men/32.jpg",
    coursesCount: 2,
    rating: 4.8,
    order: 3,
    isActive: true,
  },
  {
    slug: "raghavendra-nair",
    name: "Raghavendra Nair",
    role: "Former Retail Credit Analyst",
    city: "Bengaluru",
    specialty: "Credit Scores & Loans",
    categorySlug: "credit-loans",
    bio: "Analyzed over 15,000 retail loan files before dedicating his work to helping learners understand EMIs and credit health.",
    photoUrl: "https://randomuser.me/api/portraits/men/46.jpg",
    coursesCount: 1,
    rating: 4.8,
    order: 4,
    isActive: true,
  },
  {
    slug: "siddharth-bansal",
    name: "CA Siddharth Bansal",
    role: "Chartered Accountant & Educator",
    city: "Noida",
    specialty: "Taxes & Compliance",
    categorySlug: "taxes-compliance",
    bio: "Helps salaried professionals and freelancers understand Form 16, AIS reconciliation, and clean tax filing without confusion.",
    photoUrl: "https://randomuser.me/api/portraits/men/75.jpg",
    coursesCount: 1,
    rating: 4.8,
    order: 5,
    isActive: true,
  },
  {
    slug: "kavita-menon",
    name: "Kavita Menon",
    role: "Public Speaking & Career Coach",
    city: "Chennai",
    specialty: "Interview & Soft Skills",
    categorySlug: "career-tech-skills",
    bio: "Trained 4,000+ engineering and commerce students on crisp presentations, structured interviews, and confident workplace communication.",
    photoUrl: "https://randomuser.me/api/portraits/women/65.jpg",
    coursesCount: 2,
    rating: 4.9,
    order: 6,
    isActive: true,
  },
  {
    slug: "rajesh-mistri",
    name: "Rajesh Mistri",
    role: "Master Plumber & Home Repair Specialist",
    city: "Jaipur",
    specialty: "Home Repairs & Plumbing",
    categorySlug: "home-repairs-maintenance",
    bio: "18+ years solving real household plumbing and painting problems, teaching clear step-by-step DIY fixes anyone can do safely.",
    photoUrl: "https://randomuser.me/api/portraits/men/52.jpg",
    coursesCount: 2,
    rating: 4.9,
    order: 7,
    isActive: true,
  },
  {
    slug: "chef-harpreet-singh",
    name: "Chef Harpreet Singh",
    role: "Commercial Kitchen Chef & Culinary Trainer",
    city: "Amritsar",
    specialty: "Food & Cooking",
    categorySlug: "food-cooking",
    bio: "20 years running North Indian kitchens and teaching authentic halwai techniques, spices, and restaurant-grade cooking at home.",
    photoUrl: "https://randomuser.me/api/portraits/men/61.jpg",
    coursesCount: 2,
    rating: 4.9,
    order: 8,
    isActive: true,
  },
  {
    slug: "suresh-verma",
    name: "Suresh Verma",
    role: "Licensed Electrician & Safety Trainer",
    city: "Lucknow",
    specialty: "Construction & Skilled Trades",
    categorySlug: "construction-trades",
    bio: "15 years in residential and commercial electrical work, teaching practical switchboard wiring and MCB safety checks.",
    photoUrl: "https://randomuser.me/api/portraits/men/22.jpg",
    coursesCount: 1,
    rating: 4.8,
    order: 9,
    isActive: true,
  },
];

export const SEED_FAQS = [
  {
    question: "What makes Usool School different from a conventional course site?",
    answer:
      "Usool School is built around 'Learn from the Doers' — real chefs, plumbers, electricians, bankers, mechanics, and digital practitioners sharing hands-on practical demonstrations rather than dry theory.",
  },
  {
    question: "What practical skills can I learn here?",
    answer:
      "Explore 12+ practical domains: Home Repairs & Maintenance, Food & Cooking, Business & Entrepreneurship, Banking & Finance, Arts & Creativity, Technology & Digital Skills, Beauty & Lifestyle, Skilled Trades, Agriculture, Automotive, Communication, and Health & Fitness.",
  },
  {
    question: "Can anyone become a Trainer on Usool School?",
    answer:
      "Yes! You do not need to be a professor to teach. If you have a real-world practical skill, apply via Become a Trainer. Once verified by our Admin team, you can upload free or paid skill videos and earn.",
  },
  {
    question: "How are uploaded skill videos verified before going live?",
    answer:
      "Every course and video submitted by a trainer goes through our Admin verification workflow first, ensuring clarity, safety, and practical accuracy before learners can enroll or purchase.",
  },
  {
    question: "Do I get a certificate and community support?",
    answer:
      "Yes. You can ask questions and share feedback in the Usool Community, track complete lesson progress in your Dashboard, and earn QR-verified completion certificates.",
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

const LESSON_THUMBNAIL_MAP: Record<string, string> = {
  "how-to-fix-a-leaking-tap": "/images/lesson-fix-tap.jpg",
  "how-to-make-restaurant-style-samosas": "/images/lesson-samosa.jpg",
  "how-to-paint-a-wall-like-a-professional": "/images/lesson-paint-room.jpg",
  "mobile-photography-tips": "/images/lesson-mobile-photo.jpg",
  "workplace-communication-and-excel": "/images/lesson-excel.jpg",
  "how-to-create-your-first-business-website": "/images/lesson-excel.jpg",
  "how-to-understand-a-loan-application": "/images/msme-shopkeeper.jpg",
  "how-to-change-a-switchboard-safely": "/images/doer-builder.jpg",
  "ai-productivity-for-students-and-teams": "/images/student-workshop.jpg",
  "smart-study-systems-and-concept-mastery": "/images/indian-classroom.jpg",
};

export function getCourseThumbnailSrc(slug: string, categorySlug?: string): string {
  if (LESSON_THUMBNAIL_MAP[slug]) {
    return LESSON_THUMBNAIL_MAP[slug];
  }
  switch (categorySlug) {
    case "home-repairs-maintenance":
      return "/images/lesson-fix-tap.jpg";
    case "food-cooking":
      return "/images/lesson-samosa.jpg";
    case "arts-creativity":
      return "/images/lesson-mobile-photo.jpg";
    case "construction-trades":
      return "/images/doer-builder.jpg";
    case "business-startups":
      return "/images/msme-shopkeeper.jpg";
    default:
      return "/images/lesson-excel.jpg";
  }
}
