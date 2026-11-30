import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IOtpToken extends Document {
  email: string;
  codeHash: string;
  attempts: number;
  expiresAt: Date;
  consumed: boolean;
  createdAt: Date;
}

const OtpTokenSchema = new Schema<IOtpToken>(
  {
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    codeHash: { type: String, required: true },
    attempts: { type: Number, default: 0 },
    expiresAt: { type: Date, required: true },
    consumed: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

OtpTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
OtpTokenSchema.index({ email: 1, createdAt: -1 });

export const OtpTokenModel: Model<IOtpToken> =
  mongoose.models.OtpToken ??
  mongoose.model<IOtpToken>("OtpToken", OtpTokenSchema);
