"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Star, Trash2 } from "lucide-react";
import { reviewSchema } from "@/lib/validations/review";
import { deleteReviewAction, upsertReviewAction } from "@/actions/review.actions";
import type { ReviewDTO } from "@/types";

interface ReviewFormClientProps {
  productId: string;
  existingReview: ReviewDTO | null;
}

export function ReviewFormClient({
  productId,
  existingReview,
}: ReviewFormClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [rating, setRating] = useState<number>(existingReview?.rating ?? 5);
  const [comment, setComment] = useState<string>(existingReview?.comment ?? "");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[] | undefined>>({});
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatusMessage(null);
    setFieldErrors({});

    const parsed = reviewSchema.safeParse({ rating, comment });
    if (!parsed.success) {
      const errs: Record<string, string[]> = {};
      for (const issue of parsed.error.issues) {
        const k = String(issue.path[0] ?? "_form");
        errs[k] = errs[k] || [];
        errs[k].push(issue.message);
      }
      setFieldErrors(errs);
      return;
    }

    startTransition(async () => {
      const res = await upsertReviewAction(productId, parsed.data);
      if (res.success) {
        setStatusMessage({ type: "success", text: res.message });
        router.refresh();
      } else {
        setFieldErrors(res.fieldErrors ?? {});
        setStatusMessage({ type: "error", text: res.message });
      }
    });
  }

  function handleDelete() {
    if (!existingReview) return;
    setStatusMessage(null);
    startTransition(async () => {
      const res = await deleteReviewAction(existingReview._id);
      if (res.success) {
        setComment("");
        setRating(5);
        setStatusMessage({ type: "success", text: res.message });
        router.refresh();
      } else {
        setStatusMessage({ type: "error", text: res.message });
      }
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-[#E6DFD3] bg-white p-5 space-y-4"
    >
      <div className="flex items-center justify-between">
        <h4 className="font-editorial text-lg font-semibold text-zinc-900">
          {existingReview ? "Edit Your Verified Review" : "Write a Verified Review"}
        </h4>
        {existingReview && (
          <button
            type="button"
            disabled={isPending}
            onClick={handleDelete}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-700 hover:underline disabled:opacity-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete Review
          </button>
        )}
      </div>

      <div>
        <span className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1.5">
          Rating
        </span>
        <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Star rating">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
              className="p-1 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B85D3B]"
            >
              <Star
                className={`h-6 w-6 transition-colors ${
                  star <= rating
                    ? "fill-amber-400 text-amber-400"
                    : "text-zinc-300"
                }`}
              />
            </button>
          ))}
          <span className="ml-2 text-sm font-medium text-zinc-600">
            {rating} / 5
          </span>
        </div>
        {fieldErrors.rating && (
          <p role="alert" className="mt-1 text-xs text-rose-600">
            {fieldErrors.rating[0]}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="review-comment"
          className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1.5"
        >
          Your Experience
        </label>
        <textarea
          id="review-comment"
          rows={3}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          aria-describedby={fieldErrors.comment ? "review-comment-error" : undefined}
          placeholder="Share how this item fits your daily routine..."
          className="w-full rounded-xl border border-[#DFD5C5] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#B85D3B] focus:bg-white focus:outline-none"
        />
        {fieldErrors.comment && (
          <p id="review-comment-error" role="alert" className="mt-1 text-xs text-rose-600">
            {fieldErrors.comment[0]}
          </p>
        )}
      </div>

      {statusMessage && (
        <div
          role="alert"
          className={`rounded-xl px-3.5 py-2.5 text-xs font-medium ${
            statusMessage.type === "success"
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-rose-50 text-rose-800 border border-rose-200"
          }`}
        >
          {statusMessage.text}
        </div>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="rounded-full bg-[#18181B] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#B85D3B] disabled:opacity-50 transition-colors"
      >
        {isPending
          ? "Submitting..."
          : existingReview
          ? "Update Review"
          : "Publish Review"}
      </button>
    </form>
  );
}
