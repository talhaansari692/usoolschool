import { connectToDatabase, isDatabaseConfigured } from "@/lib/db/mongoose";
import {
  CommunityPostModel,
  type CommunityPostType,
} from "@/lib/db/models/community";

export interface CommunityReplyView {
  authorName: string;
  authorRole: string;
  body: string;
  createdAtIso: string;
}

export interface CommunityPostView {
  id: string;
  authorName: string;
  authorRole: string;
  title: string;
  body: string;
  categorySlug: string;
  categoryNameEn: string;
  postType: CommunityPostType;
  likesCount: number;
  replies: CommunityReplyView[];
  createdAtIso: string;
}

export const SEED_COMMUNITY_POSTS: CommunityPostView[] = [
  {
    id: "seed-tap-ceramic-cartridge",
    authorName: "Rohan Sharma",
    authorRole: "LEARNER",
    title: "How do I tell if my kitchen tap has a washer or a ceramic cartridge?",
    body: "My bathroom quarter-turn tap keeps dripping even after tightening. Should I buy a rubber washer or a full brass ceramic spindle?",
    categorySlug: "home-repairs-maintenance",
    categoryNameEn: "Home Repairs & Maintenance",
    postType: "QUESTION",
    likesCount: 18,
    createdAtIso: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    replies: [
      {
        authorName: "Rajesh Mistri",
        authorRole: "INSTRUCTOR",
        body: "Quarter-turn taps almost always use a ceramic cartridge rather than a rubber washer. Turn off the angle valve, pop off the top cap with a flat screwdriver, and check whether it turns 90 degrees or multiple rounds.",
        createdAtIso: new Date(Date.now() - 90 * 60 * 1000).toISOString(),
      },
    ],
  },
  {
    id: "seed-samosa-crisp-crust",
    authorName: "Chef Harpreet Singh",
    authorRole: "INSTRUCTOR",
    title: "Practitioner Tip: Why resting samosa dough for 25 mins stops oil blisters",
    body: "Many learners ask why bubbles form on samosa pastry while frying. Warm oil is culprit #1, and skipping the 25-minute damp cloth rest is culprit #2. Try slow frying at 145-150°C.",
    categorySlug: "food-cooking",
    categoryNameEn: "Food & Cooking",
    postType: "TIP",
    likesCount: 34,
    createdAtIso: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
    replies: [
      {
        authorName: "Neha Verma",
        authorRole: "LEARNER",
        body: "Tried this yesterday with 4 tbsp warm ghee per 250g maida — came out crisp and stayed crunchy even after 2 hours!",
        createdAtIso: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
      },
    ],
  },
  {
    id: "seed-loan-kfs-check",
    authorName: "Ankit Gupta",
    authorRole: "LEARNER",
    title: "Checked my bank's Key Fact Statement before signing — saved ₹8,400",
    body: "Watched the loan application lesson and spotted an optional bundled insurance fee added to my sanction letter. Requested removal before disbursement!",
    categorySlug: "banking-finance",
    categoryNameEn: "Banking & Finance",
    postType: "SHOWCASE",
    likesCount: 41,
    createdAtIso: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    replies: [],
  },
  {
    id: "seed-switchboard-earthing",
    authorName: "Suresh Verma",
    authorRole: "INSTRUCTOR",
    title: "Always test earth continuity before replacing a 16A power socket",
    body: "If you ever feel a mild tingle on a mixer grinder or washing machine body, check the green earth terminal first before assuming the appliance is faulty.",
    categorySlug: "construction-trades",
    categoryNameEn: "Construction & Skilled Trades",
    postType: "TIP",
    likesCount: 27,
    createdAtIso: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
    replies: [],
  },
];

export async function getCommunityPosts(options?: {
  category?: string;
  q?: string;
}): Promise<CommunityPostView[]> {
  let posts: CommunityPostView[] = [];

  if (isDatabaseConfigured()) {
    try {
      await connectToDatabase();
      const docs = await CommunityPostModel.find({})
        .sort({ createdAt: -1 })
        .limit(50)
        .lean();

      if (docs.length > 0) {
        posts = docs.map((d) => ({
          id: String(d._id),
          authorName: d.authorName,
          authorRole: d.authorRole,
          title: d.title,
          body: d.body,
          categorySlug: d.categorySlug,
          categoryNameEn: d.categoryNameEn,
          postType: d.postType,
          likesCount: d.likesCount ?? 0,
          createdAtIso: new Date(d.createdAt).toISOString(),
          replies: (d.replies ?? []).map((r) => ({
            authorName: r.authorName,
            authorRole: r.authorRole,
            body: r.body,
            createdAtIso: new Date(r.createdAt).toISOString(),
          })),
        }));
      }
    } catch {
      // Fall back gracefully to seeded community posts
    }
  }

  if (posts.length === 0) {
    posts = [...SEED_COMMUNITY_POSTS];
  }

  if (options?.category && options.category !== "all") {
    posts = posts.filter((p) => p.categorySlug === options.category);
  }

  if (options?.q && options.q.trim()) {
    const term = options.q.trim().toLowerCase();
    posts = posts.filter(
      (p) =>
        p.title.toLowerCase().includes(term) ||
        p.body.toLowerCase().includes(term) ||
        p.categoryNameEn.toLowerCase().includes(term)
    );
  }

  return posts;
}
