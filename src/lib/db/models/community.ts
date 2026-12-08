import mongoose, { Schema, type Document, type Model } from "mongoose";

export type CommunityPostType = "QUESTION" | "TIP" | "SHOWCASE";

export interface ICommunityReply {
  authorId: string;
  authorName: string;
  authorRole: string;
  body: string;
  createdAt: Date;
}

export interface ICommunityPost extends Document {
  authorId: string;
  authorName: string;
  authorRole: string;
  title: string;
  body: string;
  categorySlug: string;
  categoryNameEn: string;
  postType: CommunityPostType;
  likesCount: number;
  likedByUserIds: string[];
  replies: ICommunityReply[];
  createdAt: Date;
  updatedAt: Date;
}

const ReplySchema = new Schema<ICommunityReply>(
  {
    authorId: { type: String, required: true },
    authorName: { type: String, required: true, trim: true },
    authorRole: { type: String, default: "LEARNER" },
    body: { type: String, required: true, trim: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const CommunityPostSchema = new Schema<ICommunityPost>(
  {
    authorId: { type: String, required: true, index: true },
    authorName: { type: String, required: true, trim: true },
    authorRole: { type: String, default: "LEARNER" },
    title: { type: String, required: true, trim: true },
    body: { type: String, required: true, trim: true },
    categorySlug: { type: String, required: true, index: true },
    categoryNameEn: { type: String, required: true },
    postType: {
      type: String,
      enum: ["QUESTION", "TIP", "SHOWCASE"],
      default: "QUESTION",
    },
    likesCount: { type: Number, default: 0 },
    likedByUserIds: { type: [String], default: [] },
    replies: { type: [ReplySchema], default: [] },
  },
  { timestamps: true }
);

export const CommunityPostModel: Model<ICommunityPost> =
  mongoose.models.CommunityPost ??
  mongoose.model<ICommunityPost>("CommunityPost", CommunityPostSchema);
