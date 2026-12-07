import Link from "next/link";
import { Star } from "lucide-react";
import { requireAdmin } from "@/lib/auth-helpers";
import { listAdminReviews } from "@/lib/services/review.service";
import { formatDate } from "@/lib/format";
import { AdminDeleteReviewButton } from "@/components/admin/AdminDeleteReviewButton";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  await requireAdmin();
  const reviews = await listAdminReviews();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Customer Reviews Moderation
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Audit verified buyer feedback. Deleting a review automatically recalculates the product rating.
        </p>
      </div>

      {reviews.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          No customer reviews submitted yet.
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((rev) => (
            <div
              key={rev._id}
              className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Link
                    href={`/products/${rev.product._id}`}
                    className="text-sm font-bold text-indigo-600 hover:underline"
                  >
                    {rev.product.name}
                  </Link>
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                    {rev.rating} / 5
                  </span>
                </div>
                <p className="text-sm text-slate-700">{rev.comment}</p>
                <p className="text-xs text-slate-500">
                  By <strong className="text-slate-700">{rev.user.name}</strong> (
                  {rev.user.email}) · {formatDate(rev.createdAt)}
                </p>
              </div>

              <AdminDeleteReviewButton reviewId={rev._id} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
