import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Star, ShieldCheck, Truck } from "lucide-react";
import {
  getProductById,
  getSeededProductIds,
} from "@/lib/services/product.service";
import { capitalizeLabel, formatCurrency } from "@/lib/format";
import { BackButton } from "@/components/store/BackButton";
import { ProductImageGallery } from "@/components/store/ProductImageGallery";
import { ProductPurchasePanel } from "@/components/store/ProductPurchasePanel";
import { ReviewSection } from "@/components/store/ReviewSection";
import { RelatedProductsSection } from "@/components/store/RelatedProductsSection";

export const revalidate = 60;

export async function generateStaticParams() {
  const ids = await getSeededProductIds(20);
  return ids.map((id) => ({ id }));
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductById(id, false);

  if (!product) {
    notFound();
  }

  const primaryImage = product.images[0] || "/images/velora-logo.svg";

  return (
    <div className="space-y-14">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <BackButton label="Back to Catalog" fallbackHref="/products" />

        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs text-zinc-500"
        >
          <Link href="/categories" className="hover:text-zinc-900">
            Categories
          </Link>
          <span>/</span>
          <Link
            href={`/categories/${product.category}`}
            className="hover:text-zinc-900"
          >
            {capitalizeLabel(product.category)}
          </Link>
          <span>/</span>
          <Link
            href={`/categories/${product.category}/${product.subCategory}`}
            className="hover:text-zinc-900"
          >
            {capitalizeLabel(product.subCategory)}
          </Link>
        </nav>
      </div>

      {/* Main Product Showcase */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 items-start">
        <ProductImageGallery name={product.name} images={product.images} />

        <div className="space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#B85D3B]">
              {product.brand}
            </p>
            <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-zinc-900 mt-1">
              {product.name}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-4">
              <span className="font-mono text-2xl font-bold text-zinc-900">
                {formatCurrency(product.price)}
              </span>

              <div className="flex items-center gap-1.5 rounded-full border border-[#E6DFD3] bg-white px-3 py-1 text-xs font-medium text-zinc-700">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                <span>
                  {product.rating > 0 ? product.rating.toFixed(1) : "New"}
                </span>
                <span className="text-zinc-400">
                  ({product.numReviews} review{product.numReviews === 1 ? "" : "s"})
                </span>
              </div>

              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  product.stock > 5
                    ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                    : product.stock > 0
                    ? "bg-amber-50 text-amber-800 border border-amber-200"
                    : "bg-rose-50 text-rose-800 border border-rose-200"
                }`}
              >
                {product.stock > 5
                  ? "In Stock"
                  : product.stock > 0
                  ? `Low Stock (${product.stock} left)`
                  : "Out of Stock"}
              </span>
            </div>
          </div>

          <p className="text-sm sm:text-base text-zinc-600 leading-relaxed border-t border-b border-[#E6DFD3] py-5">
            {product.description}
          </p>

          <ProductPurchasePanel
            product={{
              _id: product._id,
              name: product.name,
              price: product.price,
              stock: product.stock,
              image: primaryImage,
              variants: product.variants,
            }}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="flex items-center gap-2.5 rounded-xl border border-[#E6DFD3] bg-white px-4 py-3 text-xs text-zinc-600">
              <Truck className="h-4 w-4 text-[#B85D3B] shrink-0" />
              <span>Free delivery above ₹2,000</span>
            </div>
            <div className="flex items-center gap-2.5 rounded-xl border border-[#E6DFD3] bg-white px-4 py-3 text-xs text-zinc-600">
              <ShieldCheck className="h-4 w-4 text-[#1E4D3B] shrink-0" />
              <span>Cash on Delivery &amp; 7-Day Returns</span>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section inside Suspense boundary */}
      <Suspense
        fallback={
          <div className="h-48 rounded-2xl border border-[#E6DFD3] bg-white animate-pulse" />
        }
      >
        <ReviewSection
          productId={product._id}
          averageRating={product.rating}
          numReviews={product.numReviews}
        />
      </Suspense>

      {/* Related Products inside Suspense boundary */}
      <Suspense
        fallback={
          <div className="h-64 rounded-2xl border border-[#E6DFD3] bg-white animate-pulse" />
        }
      >
        <RelatedProductsSection
          productId={product._id}
          category={product.category}
        />
      </Suspense>
    </div>
  );
}
