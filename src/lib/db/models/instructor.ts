import mongoose, { Schema, type Document, type Model } from "mongoose";

export type InstructorApprovalStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface IInstructor extends Document {
  userId?: mongoose.Types.ObjectId;
  email?: string;
  slug: string;
  name: string;
  role: string;
  city: string;
  specialty: string;
  categorySlug: string;
  photoUrl?: string;
  sampleVideoUrl?: string;
  bio: string;
  coursesCount: number;
  rating: number;
  order: number;
  isActive: boolean;
  approvalStatus: InstructorApprovalStatus;
  reviewNotes?: string;
  reviewedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const InstructorSchema = new Schema<IInstructor>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", index: true, sparse: true },
    email: { type: String, lowercase: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    specialty: { type: String, required: true, trim: true },
    categorySlug: { type: String, required: true, trim: true },
    photoUrl: { type: String, trim: true, default: "" },
    sampleVideoUrl: { type: String, trim: true, default: "" },
    bio: { type: String, required: true, trim: true },
    coursesCount: { type: Number, default: 1 },
    rating: { type: Number, default: 4.8 },
    order: { type: Number, default: 10 },
    isActive: { type: Boolean, default: true, index: true },
    approvalStatus: {
      type: String,
      enum: ["PENDING", "APPROVED", "REJECTED"],
      default: "APPROVED",
      index: true,
    },
    reviewNotes: { type: String, trim: true },
    reviewedAt: { type: Date },
  },
  { timestamps: true }
);

export const InstructorModel: Model<IInstructor> =
  mongoose.models.Instructor ??
  mongoose.model<IInstructor>("Instructor", InstructorSchema);
