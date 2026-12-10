import { z } from "zod";

export const SUPPORT_TOPICS = [
  "Course or lesson access",
  "Payment or enrollment",
  "Certificate",
  "Account",
  "Other",
] as const;

export const supportRequestSchema = z.object({
  topic: z.enum(SUPPORT_TOPICS),
  message: z.string().trim().min(10, "Please enter at least 10 characters.").max(2000),
});
