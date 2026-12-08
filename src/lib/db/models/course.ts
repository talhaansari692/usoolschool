import mongoose, { Schema, type Document, type Model } from "mongoose";

export type CourseLevel = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
export type CourseStatus = "DRAFT" | "PENDING_REVIEW" | "PUBLISHED" | "ARCHIVED";
export type LessonType = "VIDEO" | "ARTICLE" | "PDF" | "QUIZ" | "ASSIGNMENT";

export interface ILessonItem {
  slug: string;
  titleEn: string;
  titleHi?: string;
  type: LessonType;
  order: number;
  durationMin: number;
  isFreePreview: boolean;
  summaryEn: string;
  videoUrl?: string;
  articleBody?: string;
}

export interface IModuleItem {
  titleEn: string;
  titleHi?: string;
  order: number;
  unlockAfterDays: number;
  lessons: ILessonItem[];
}

export interface ICourse extends Document {
  slug: string;
  titleEn: string;
  titleHi?: string;
  subtitleEn: string;
  subtitleHi?: string;
  descriptionEn: string;
  categorySlug: string;
  categoryNameEn: string;
  tags: string[];
  level: CourseLevel;
  language: "EN" | "HI";
  pricePaise: number;
  gstRatePercent: number;
  isFree: boolean;
  dripEnabled: boolean;
  status: CourseStatus;
  instructorName: string;
  instructorRole: string;
  instructorBio: string;
  thumbnailAlt: string;
  outcomes: string[];
  modules: IModuleItem[];
  totalDurationMin: number;
  avgRating: number;
  reviewCount: number;
  createdByUserId?: mongoose.Types.ObjectId;
  reviewNotes?: string;
  reviewedBy?: string;
  reviewedAt?: Date;
  publishedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const LessonSchema = new Schema<ILessonItem>(
  {
    slug: { type: String, required: true },
    titleEn: { type: String, required: true },
    titleHi: { type: String },
    type: {
      type: String,
      enum: ["VIDEO", "ARTICLE", "PDF", "QUIZ", "ASSIGNMENT"],
      required: true,
    },
    order: { type: Number, required: true },
    durationMin: { type: Number, default: 10 },
    isFreePreview: { type: Boolean, default: false },
    summaryEn: { type: String, required: true },
    videoUrl: { type: String, trim: true },
    articleBody: { type: String },
  },
  { _id: false }
);

const ModuleSchema = new Schema<IModuleItem>(
  {
    titleEn: { type: String, required: true },
    titleHi: { type: String },
    order: { type: Number, required: true },
    unlockAfterDays: { type: Number, default: 0 },
    lessons: { type: [LessonSchema], default: [] },
  },
  { _id: false }
);

const CourseSchema = new Schema<ICourse>(
  {
    slug: { type: String, required: true, unique: true, index: true },
    titleEn: { type: String, required: true },
    titleHi: { type: String },
    subtitleEn: { type: String, required: true },
    subtitleHi: { type: String },
    descriptionEn: { type: String, required: true },
    categorySlug: { type: String, required: true, index: true },
    categoryNameEn: { type: String, required: true },
    tags: { type: [String], default: [] },
    level: {
      type: String,
      enum: ["BEGINNER", "INTERMEDIATE", "ADVANCED"],
      default: "BEGINNER",
    },
    language: { type: String, enum: ["EN", "HI"], default: "EN" },
    pricePaise: { type: Number, default: 0 },
    gstRatePercent: { type: Number, default: 18 },
    isFree: { type: Boolean, default: false },
    dripEnabled: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ["DRAFT", "PENDING_REVIEW", "PUBLISHED", "ARCHIVED"],
      default: "PUBLISHED",
      index: true,
    },
    instructorName: { type: String, required: true },
    instructorRole: { type: String, required: true },
    instructorBio: { type: String, required: true },
    thumbnailAlt: { type: String, required: true },
    outcomes: { type: [String], default: [] },
    modules: { type: [ModuleSchema], default: [] },
    totalDurationMin: { type: Number, default: 0 },
    avgRating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
    createdByUserId: { type: Schema.Types.ObjectId, ref: "User", index: true },
    reviewNotes: { type: String, trim: true },
    reviewedBy: { type: String, trim: true },
    reviewedAt: { type: Date },
    publishedAt: { type: Date },
  },
  { timestamps: true }
);

CourseSchema.index({
  titleEn: "text",
  subtitleEn: "text",
  descriptionEn: "text",
  tags: "text",
});

export const CourseModel: Model<ICourse> =
  mongoose.models.Course ?? mongoose.model<ICourse>("Course", CourseSchema);
