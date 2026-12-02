export const CATEGORY_TYPES = [
  "SKILLS",
  "BUSINESS",
  "ACADEMICS",
  "FINANCE",
  "TECHNOLOGY",
  "CREATIVE",
  "GENERAL",
] as const;

export type CategoryType = (typeof CATEGORY_TYPES)[number];

export const CATEGORY_ICONS = [
  "Briefcase",
  "BookOpen",
  "GraduationCap",
  "DollarSign",
  "Code",
  "Layers",
  "Video",
  "Sparkles",
] as const;

export type CategoryIcon = (typeof CATEGORY_ICONS)[number];
