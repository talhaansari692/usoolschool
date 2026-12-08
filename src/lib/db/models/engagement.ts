import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IEnrollment extends Document {
  userId: mongoose.Types.ObjectId;
  courseSlug: string;
  progressPercent: number;
  completedLessonSlugs: string[];
  lastWatchedLessonSlug?: string;
  lastAccessedAt?: Date;
  enrolledAt: Date;
  completedAt?: Date;
}

const EnrollmentSchema = new Schema<IEnrollment>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    courseSlug: { type: String, required: true, index: true },
    progressPercent: { type: Number, default: 0 },
    completedLessonSlugs: { type: [String], default: [] },
    lastWatchedLessonSlug: { type: String, trim: true },
    lastAccessedAt: { type: Date },
    enrolledAt: { type: Date, default: Date.now },
    completedAt: { type: Date },
  },
  { timestamps: true }
);

EnrollmentSchema.index({ userId: 1, courseSlug: 1 }, { unique: true });

export const EnrollmentModel: Model<IEnrollment> =
  mongoose.models.Enrollment ??
  mongoose.model<IEnrollment>("Enrollment", EnrollmentSchema);

export interface ILiveClass extends Document {
  slug: string;
  titleEn: string;
  description: string;
  hostName: string;
  hostRole: string;
  startsAt: Date;
  durationMin: number;
  capacity: number;
  isFree: boolean;
  pricePaise: number;
  topicTag: string;
  status: "SCHEDULED" | "LIVE" | "ENDED" | "CANCELLED";
}

const LiveClassSchema = new Schema<ILiveClass>(
  {
    slug: { type: String, required: true, unique: true },
    titleEn: { type: String, required: true },
    description: { type: String, required: true },
    hostName: { type: String, required: true },
    hostRole: { type: String, required: true },
    startsAt: { type: Date, required: true, index: true },
    durationMin: { type: Number, default: 60 },
    capacity: { type: Number, default: 100 },
    isFree: { type: Boolean, default: true },
    pricePaise: { type: Number, default: 0 },
    topicTag: { type: String, required: true },
    status: {
      type: String,
      enum: ["SCHEDULED", "LIVE", "ENDED", "CANCELLED"],
      default: "SCHEDULED",
    },
  },
  { timestamps: true }
);

export const LiveClassModel: Model<ILiveClass> =
  mongoose.models.LiveClass ??
  mongoose.model<ILiveClass>("LiveClass", LiveClassSchema);

export interface INewsletterSubscriber extends Document {
  email: string;
  locale: "EN" | "HI";
  createdAt: Date;
}

const NewsletterSchema = new Schema<INewsletterSubscriber>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    locale: { type: String, enum: ["EN", "HI"], default: "EN" },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const NewsletterModel: Model<INewsletterSubscriber> =
  mongoose.models.NewsletterSubscriber ??
  mongoose.model<INewsletterSubscriber>("NewsletterSubscriber", NewsletterSchema);

export interface IContactMessage extends Document {
  name: string;
  email: string;
  topic: string;
  message: string;
  createdAt: Date;
}

const ContactMessageSchema = new Schema<IContactMessage>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    topic: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const ContactMessageModel: Model<IContactMessage> =
  mongoose.models.ContactMessage ??
  mongoose.model<IContactMessage>("ContactMessage", ContactMessageSchema);

export interface ICertificate extends Document {
  certificateId: string;
  userId: mongoose.Types.ObjectId;
  userName: string;
  userEmail: string;
  courseSlug: string;
  courseTitle: string;
  categoryName: string;
  issuedAt: Date;
}

const CertificateSchema = new Schema<ICertificate>(
  {
    certificateId: { type: String, required: true, unique: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    userName: { type: String, required: true },
    userEmail: { type: String, required: true, lowercase: true },
    courseSlug: { type: String, required: true },
    courseTitle: { type: String, required: true },
    categoryName: { type: String, required: true },
    issuedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

CertificateSchema.index({ userId: 1, courseSlug: 1 }, { unique: true });

export const CertificateModel: Model<ICertificate> =
  mongoose.models.Certificate ??
  mongoose.model<ICertificate>("Certificate", CertificateSchema);
