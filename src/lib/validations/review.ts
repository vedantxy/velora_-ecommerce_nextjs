import { z } from "zod";

export const reviewSchema = z.object({
  rating: z.coerce
    .number()
    .int("Rating must be a whole star")
    .min(1, "Please select at least 1 star")
    .max(5, "Rating cannot exceed 5 stars"),
  comment: z
    .string()
    .trim()
    .min(5, "Review comment must be at least 5 characters")
    .max(1500, "Review comment cannot exceed 1500 characters"),
});

export type ReviewInput = z.infer<typeof reviewSchema>;
