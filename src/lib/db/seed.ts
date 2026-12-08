import { connectToDatabase } from "./mongoose";
import { CategoryModel } from "./models/category";
import { CourseModel } from "./models/course";
import { InstructorModel } from "./models/instructor";
import { LiveClassModel } from "./models/engagement";
import { CommunityPostModel } from "./models/community";
import { UserModel } from "./models/user";
import { SEED_COMMUNITY_POSTS } from "@/lib/community/posts";
import {
  SEED_CATEGORIES,
  SEED_COURSES,
  SEED_INSTRUCTORS,
  SEED_LIVE_CLASSES,
} from "@/lib/catalog/courses";

export async function seedDatabase() {
  await connectToDatabase();

  for (const category of SEED_CATEGORIES) {
    await CategoryModel.findOneAndUpdate(
      { slug: category.slug },
      { $set: { ...category } },
      { upsert: true, new: true }
    );
  }

  for (const course of SEED_COURSES) {
    await CourseModel.findOneAndUpdate(
      { slug: course.slug },
      {
        $set: {
          ...course,
          status: "PUBLISHED",
          publishedAt: new Date(),
        },
      },
      { upsert: true, new: true }
    );
  }

  for (const instructor of SEED_INSTRUCTORS) {
    await InstructorModel.findOneAndUpdate(
      { slug: instructor.slug },
      { $set: { ...instructor } },
      { upsert: true, new: true }
    );
  }

  for (const session of SEED_LIVE_CLASSES) {
    await LiveClassModel.findOneAndUpdate(
      { slug: session.slug },
      {
        $set: {
          slug: session.slug,
          titleEn: session.titleEn,
          description: session.description,
          hostName: session.hostName,
          hostRole: session.hostRole,
          startsAt: new Date(session.startsAtIso),
          durationMin: session.durationMin,
          capacity: session.capacity,
          isFree: session.isFree,
          pricePaise: session.pricePaise,
          topicTag: session.topicTag,
          status: "SCHEDULED",
        },
      },
      { upsert: true, new: true }
    );
  }

  const existingPosts = await CommunityPostModel.countDocuments();
  if (existingPosts === 0) {
    for (const post of SEED_COMMUNITY_POSTS) {
      await CommunityPostModel.create({
        authorId: "seed-system",
        authorName: post.authorName,
        authorRole: post.authorRole,
        title: post.title,
        body: post.body,
        categorySlug: post.categorySlug,
        categoryNameEn: post.categoryNameEn,
        postType: post.postType,
        likesCount: post.likesCount,
        likedByUserIds: [],
        replies: post.replies.map((r) => ({
          authorId: "seed-system",
          authorName: r.authorName,
          authorRole: r.authorRole,
          body: r.body,
          createdAt: new Date(r.createdAtIso),
        })),
      });
    }
  }

  await UserModel.findOneAndUpdate(
    { email: "admin@usoolschool.in" },
    {
      $setOnInsert: {
        email: "admin@usoolschool.in",
        name: "Usool Admin",
        role: "ADMIN",
        preferredLanguage: "EN",
        onboardingCompleted: true,
        onboardingStep: 4,
      },
    },
    { upsert: true }
  );

  await UserModel.findOneAndUpdate(
    { email: "instructor@usoolschool.in" },
    {
      $setOnInsert: {
        email: "instructor@usoolschool.in",
        name: "Ananya Deshmukh",
        role: "INSTRUCTOR",
        preferredLanguage: "EN",
        onboardingCompleted: true,
        onboardingStep: 4,
      },
    },
    { upsert: true }
  );
}

const isDirectExecution =
  typeof process !== "undefined" &&
  process.argv[1] &&
  process.argv[1].endsWith("seed.ts");

if (isDirectExecution) {
  seedDatabase()
    .then(() => {
      console.log("Seeded Usool School MongoDB collections successfully.");
      process.exit(0);
    })
    .catch((err) => {
      console.error("Failed to seed database:", err);
      process.exit(1);
    });
}
