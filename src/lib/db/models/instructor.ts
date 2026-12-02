import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IInstructor extends Document {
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
  createdAt: Date;
  updatedAt: Date;
}

const InstructorSchema = new Schema<IInstructor>(
  {
    slug: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    specialty: { type: String, required: true, trim: true },
    categorySlug: { type: String, required: true, trim: true },
    photoUrl: { type: String, trim: true, default: "" },
    bio: { type: String, required: true, trim: true },
    coursesCount: { type: Number, default: 1 },
    rating: { type: Number, default: 4.8 },
    order: { type: Number, default: 10 },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const InstructorModel: Model<IInstructor> =
  mongoose.models.Instructor ??
  mongoose.model<IInstructor>("Instructor", InstructorSchema);
