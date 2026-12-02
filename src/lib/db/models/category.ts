import mongoose, { Schema, type Document, type Model } from "mongoose";
import {
  CATEGORY_ICONS,
  CATEGORY_TYPES,
  type CategoryIcon,
  type CategoryType,
} from "@/lib/catalog/constants";

export { CATEGORY_ICONS, CATEGORY_TYPES, type CategoryIcon, type CategoryType };

export interface ICategory extends Document {
  slug: string;
  nameEn: string;
  nameHi?: string;
  type: CategoryType;
  typeLabel?: string;
  description: string;
  iconName: CategoryIcon;
  order: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CategorySchema = new Schema<ICategory>(
  {
    slug: { type: String, required: true, unique: true, index: true },
    nameEn: { type: String, required: true, trim: true },
    nameHi: { type: String, trim: true },
    type: {
      type: String,
      enum: CATEGORY_TYPES,
      default: "GENERAL",
      required: true,
    },
    typeLabel: { type: String, trim: true },
    description: { type: String, required: true, trim: true },
    iconName: {
      type: String,
      enum: CATEGORY_ICONS,
      default: "BookOpen",
    },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const CategoryModel: Model<ICategory> =
  mongoose.models.Category ??
  mongoose.model<ICategory>("Category", CategorySchema);
