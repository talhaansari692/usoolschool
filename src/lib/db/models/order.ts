import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IOrder extends Document {
  orderId: string;
  paymentId?: string;
  userId: mongoose.Types.ObjectId;
  userEmail: string;
  courseSlug: string;
  courseTitle: string;
  amountPaise: number;
  currency: string;
  provider: "razorpay" | "test-checkout";
  paymentMethod?: string;
  status: "CREATED" | "PAID" | "FAILED";
  paidAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const OrderSchema = new Schema<IOrder>(
  {
    orderId: { type: String, required: true, unique: true, index: true },
    paymentId: { type: String },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    userEmail: { type: String, required: true, lowercase: true },
    courseSlug: { type: String, required: true, index: true },
    courseTitle: { type: String, required: true },
    amountPaise: { type: Number, required: true },
    currency: { type: String, default: "INR" },
    provider: {
      type: String,
      enum: ["razorpay", "test-checkout"],
      required: true,
    },
    paymentMethod: { type: String },
    status: {
      type: String,
      enum: ["CREATED", "PAID", "FAILED"],
      default: "CREATED",
      index: true,
    },
    paidAt: { type: Date },
  },
  { timestamps: true }
);

export const OrderModel: Model<IOrder> =
  mongoose.models.Order ?? mongoose.model<IOrder>("Order", OrderSchema);
