import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import { Review } from "@/models/Review";
import { ServiceError, type SessionUser } from "@/lib/auth-helpers";
import { serializeReview } from "@/lib/services/serializers";
import type { ReviewDTO } from "@/types";

export async function getProductReviews(productId: string): Promise<ReviewDTO[]> {
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    return [];
  }
  await connectToDatabase();

  const docs = await Review.find({ product: productId })
    .populate("user", "name image")
    .sort({ createdAt: -1 })
    .lean();

  return docs.map(serializeReview);
}

export async function getUserReviewEligibility(
  userId: string | null,
  productId: string
): Promise<{
  canReview: boolean;
  existingReview: ReviewDTO | null;
}> {
  if (!userId || !mongoose.Types.ObjectId.isValid(userId) || !mongoose.Types.ObjectId.isValid(productId)) {
    return { canReview: false, existingReview: null };
  }

  await connectToDatabase();

  const [deliveredOrder, existingDoc] = await Promise.all([
    Order.exists({
      user: userId,
      status: "DELIVERED",
      "items.product": new mongoose.Types.ObjectId(productId),
    }),
    Review.findOne({ product: productId, user: userId })
      .populate("user", "name image")
      .lean(),
  ]);

  return {
    canReview: Boolean(deliveredOrder),
    existingReview: existingDoc ? serializeReview(existingDoc) : null,
  };
}

export async function recalculateProductRating(productId: string): Promise<void> {
  const objId = new mongoose.Types.ObjectId(productId);
  const agg = await Review.aggregate([
    { $match: { product: objId } },
    {
      $group: {
        _id: "$product",
        avgRating: { $avg: "$rating" },
        count: { $sum: 1 },
      },
    },
  ]);

  const avgRating = agg[0]?.avgRating ? Math.round(agg[0].avgRating * 10) / 10 : 0;
  const numReviews = agg[0]?.count ?? 0;

  await Product.findByIdAndUpdate(objId, {
    $set: { rating: avgRating, numReviews },
  });
}

export async function upsertReview(params: {
  actor: SessionUser;
  productId: string;
  rating: number;
  comment: string;
}): Promise<ReviewDTO> {
  const { actor, productId, rating, comment } = params;
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    throw new ServiceError("Product not found.", 404);
  }
  await connectToDatabase();

  const productExists = await Product.exists({ _id: productId });
  if (!productExists) {
    throw new ServiceError("Product not found.", 404);
  }

  // Verified purchase check: must have at least one DELIVERED order containing this product
  const hasDeliveredPurchase = await Order.exists({
    user: actor.id,
    status: "DELIVERED",
    "items.product": new mongoose.Types.ObjectId(productId),
  });

  if (!hasDeliveredPurchase) {
    throw new ServiceError(
      "Only customers who have received this product in a delivered order can leave a review.",
      403
    );
  }

  const saved = await Review.findOneAndUpdate(
    { product: productId, user: actor.id },
    {
      $set: {
        rating,
        comment: comment.trim(),
        verifiedPurchase: true,
      },
    },
    { upsert: true, new: true, runValidators: true }
  )
    .populate("user", "name image")
    .lean();

  await recalculateProductRating(productId);
  return serializeReview(saved);
}

export async function deleteReview(params: {
  reviewId: string;
  actor: SessionUser;
}): Promise<{ productId: string }> {
  const { reviewId, actor } = params;
  if (!mongoose.Types.ObjectId.isValid(reviewId)) {
    throw new ServiceError("Review not found.", 404);
  }
  await connectToDatabase();

  const review = await Review.findById(reviewId);
  if (!review) {
    throw new ServiceError("Review not found.", 404);
  }

  if (actor.role !== "ADMIN" && review.user.toString() !== actor.id) {
    throw new ServiceError("You can only delete your own reviews.", 403);
  }

  const productId = review.product.toString();
  await Review.deleteOne({ _id: review._id });
  await recalculateProductRating(productId);

  return { productId };
}

export async function listAdminReviews() {
  await connectToDatabase();
  const docs = await Review.find({})
    .populate("user", "name email")
    .populate("product", "name images")
    .sort({ createdAt: -1 })
    .lean();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return docs.map((d: any) => ({
    _id: d._id.toString(),
    rating: Number(d.rating),
    comment: d.comment,
    verifiedPurchase: Boolean(d.verifiedPurchase ?? true),
    createdAt: new Date(d.createdAt).toISOString(),
    user: d.user
      ? {
          _id: d.user._id.toString(),
          name: d.user.name || "Customer",
          email: d.user.email || "",
        }
      : { _id: "", name: "Deleted User", email: "" },
    product: d.product
      ? {
          _id: d.product._id.toString(),
          name: d.product.name,
          image: d.product.images?.[0] || "/images/velora-logo.svg",
        }
      : { _id: "", name: "Deleted Product", image: "/images/velora-logo.svg" },
  }));
}
