import Link from "next/link";
import Image from "next/image";
import { Star } from "lucide-react";
import { formatCurrency, capitalizeLabel } from "@/lib/format";
import { WishlistButton } from "./WishlistButton";
import type { ProductDTO } from "@/types";

interface ProductCardProps {
  product: ProductDTO;
}

export function ProductCard({ product }: ProductCardProps) {
  const imageSrc = product.images[0] || "/images/velora-logo.svg";
  const outOfStock = product.stock <= 0;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#E6DFD3] bg-white transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:border-[#D5C9B6]">
      <div className="relative aspect-[4/3] overflow-hidden bg-white border-b border-[#F2ECE1]">
        <Link href={`/products/${product._id}`} className="block h-full w-full">
          <Image
            src={imageSrc}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-contain p-5 transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-700 backdrop-blur-xs">
            {capitalizeLabel(product.category)}
          </span>
          {outOfStock && (
            <span className="rounded-full bg-rose-600 px-2.5 py-0.5 text-[11px] font-semibold text-white">
              Out of Stock
            </span>
          )}
          {!outOfStock && product.stock <= 5 && (
            <span className="rounded-full bg-amber-100 border border-amber-200 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
              Only {product.stock} left
            </span>
          )}
        </div>

        <div className="absolute top-3 right-3">
          <WishlistButton productId={product._id} />
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-widest text-zinc-500">
            {product.brand}
          </p>
          <Link href={`/products/${product._id}`}>
            <h3 className="mt-1 font-editorial text-lg font-semibold leading-snug text-zinc-900 group-hover:text-[#B85D3B] transition-colors line-clamp-2">
              {product.name}
            </h3>
          </Link>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[#F4EFE6] pt-3">
          <span className="font-mono text-base font-semibold text-zinc-900">
            {formatCurrency(product.price)}
          </span>

          <div className="flex items-center gap-1 text-xs font-medium text-zinc-600">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span>{product.rating > 0 ? product.rating.toFixed(1) : "New"}</span>
            {product.numReviews > 0 && (
              <span className="text-zinc-400">({product.numReviews})</span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
