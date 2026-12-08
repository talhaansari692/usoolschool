import mongoose, { Schema, type Document, type Model } from "mongoose";

export type UserRole = "LEARNER" | "INSTRUCTOR" | "ADMIN";
export type AccountIntent = "LEARNER" | "INSTRUCTOR";
export type PreferredLanguage = "EN" | "HI";
export type LiteracyLevel = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";

export interface IUser extends Document {
  email: string;
  name?: string;
  phone?: string;
  image?: string;
  role: UserRole;
  accountIntent?: AccountIntent;
  emailVerifiedAt?: Date;
  preferredLanguage: PreferredLanguage;
  city?: string;
  occupation?: string;
  ageGroup?: string;
  goals: string[];
  literacyScore?: number;
  literacyLevel?: LiteracyLevel;
  onboardingCompleted: boolean;
  onboardingStep: number;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate?: Date;
  badges: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    name: { type: String, trim: true },
    phone: { type: String, trim: true },
    image: { type: String },
    role: {
      type: String,
      enum: ["LEARNER", "INSTRUCTOR", "ADMIN"],
      default: "LEARNER",
      required: true,
    },
    accountIntent: {
      type: String,
      enum: ["LEARNER", "INSTRUCTOR"],
    },
    emailVerifiedAt: { type: Date },
    preferredLanguage: {
      type: String,
      enum: ["EN", "HI"],
      default: "EN",
    },
    city: { type: String, trim: true },
    occupation: { type: String, trim: true },
    ageGroup: { type: String, trim: true },
    goals: { type: [String], default: [] },
    literacyScore: { type: Number },
    literacyLevel: {
      type: String,
      enum: ["BEGINNER", "INTERMEDIATE", "ADVANCED"],
    },
    onboardingCompleted: { type: Boolean, default: false },
    onboardingStep: { type: Number, default: 0 },
    currentStreak: { type: Number, default: 0 },
    longestStreak: { type: Number, default: 0 },
    lastActiveDate: { type: Date },
    badges: { type: [String], default: [] },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const UserModel: Model<IUser> =
  mongoose.models.User ?? mongoose.model<IUser>("User", UserSchema);
