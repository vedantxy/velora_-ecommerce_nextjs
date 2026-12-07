import { CheckCircle2, Star } from "lucide-react";
import { getProductReviews } from "@/lib/services/review.service";
import { formatDate } from "@/lib/format";
import { ReviewComposerGate } from "./ReviewComposerGate";

interface ReviewSectionProps {
  productId: string;
  averageRating: number;
  numReviews: number;
}

export async function ReviewSection({
  productId,
  averageRating,
  numReviews,
}: ReviewSectionProps) {
  const reviews = await getProductReviews(productId);

  return (
    <section className="space-y-6" aria-labelledby="reviews-heading">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E6DFD3] pb-4">
        <div>
          <h2 id="reviews-heading" className="font-editorial text-2xl font-semibold text-zinc-900">
            Verified Customer Reviews
          </h2>
          <p className="text-sm text-zinc-600 mt-0.5">
            Feedback exclusively from customers with delivered orders.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-[#E6DFD3] bg-white px-4 py-2.5">
          <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
          <div>
            <p className="font-mono text-lg font-bold text-zinc-900 leading-none">
              {averageRating > 0 ? averageRating.toFixed(1) : "—"}
              <span className="text-xs font-normal text-zinc-500"> / 5</span>
            </p>
            <p className="text-xs text-zinc-500 mt-0.5">
              {numReviews} review{numReviews === 1 ? "" : "s"}
            </p>
          </div>
        </div>
      </div>

      <ReviewComposerGate productId={productId} />

      {reviews.length === 0 ? (
        <p className="text-sm text-zinc-500 py-4">
          No customer reviews yet. Be the first verified buyer to review this product.
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {reviews.map((rev) => (
            <article
              key={rev._id}
              className="rounded-2xl border border-[#E6DFD3] bg-white p-5 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-sm text-zinc-900">
                    {rev.user.name}
                  </p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1E4D3B]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Verified Purchase
                    </span>
                    <span className="text-xs text-zinc-400">·</span>
                    <span className="text-xs text-zinc-500">
                      {formatDate(rev.createdAt)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      className={`h-3.5 w-3.5 ${
                        n <= rev.rating
                          ? "fill-amber-400 text-amber-400"
                          : "text-zinc-200"
                      }`}
                    />
                  ))}
                </div>
              </div>

              <p className="text-sm text-zinc-700 leading-relaxed">{rev.comment}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
