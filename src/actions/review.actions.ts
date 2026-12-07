"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { getCurrentUser, requireUser, ServiceError } from "@/lib/auth-helpers";
import {
  deleteReview,
  getUserReviewEligibility,
  upsertReview,
} from "@/lib/services/review.service";
import { reviewSchema, type ReviewInput } from "@/lib/validations/review";
import { zodToFieldErrors } from "@/lib/validations/helpers";
import type { ActionResult, ReviewDTO } from "@/types";

export async function checkReviewEligibilityAction(productId: string): Promise<{
  loggedIn: boolean;
  canReview: boolean;
  existingReview: ReviewDTO | null;
}> {
  const user = await getCurrentUser();
  if (!user) {
    return { loggedIn: false, canReview: false, existingReview: null };
  }
  const eligibility = await getUserReviewEligibility(user.id, productId);
  return {
    loggedIn: true,
    canReview: eligibility.canReview,
    existingReview: eligibility.existingReview,
  };
}

export async function upsertReviewAction(
  productId: string,
  input: ReviewInput
): Promise<ActionResult<ReviewDTO>> {
  try {
    const user = await requireUser();

    const parsed = reviewSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        message: "Please fix the review form errors.",
        fieldErrors: zodToFieldErrors(parsed.error),
      };
    }

    const review = await upsertReview({
      actor: user,
      productId,
      rating: parsed.data.rating,
      comment: parsed.data.comment,
    });

    revalidateTag("products", "max");
    revalidatePath(`/products/${productId}`);
    revalidatePath("/products");
    revalidatePath("/admin/reviews");

    return {
      success: true,
      message: "Your verified review has been published.",
      data: review,
    };
  } catch (err) {
    if (err instanceof ServiceError) {
      return { success: false, message: err.message };
    }
    return {
      success: false,
      message: "Unable to save review right now.",
    };
  }
}

export async function deleteReviewAction(
  reviewId: string
): Promise<ActionResult> {
  try {
    const user = await requireUser();
    const { productId } = await deleteReview({ reviewId, actor: user });

    revalidateTag("products", "max");
    revalidatePath(`/products/${productId}`);
    revalidatePath("/products");
    revalidatePath("/admin/reviews");

    return {
      success: true,
      message: "Review deleted.",
    };
  } catch (err) {
    if (err instanceof ServiceError) {
      return { success: false, message: err.message };
    }
    return {
      success: false,
      message: "Unable to delete review.",
    };
  }
}
