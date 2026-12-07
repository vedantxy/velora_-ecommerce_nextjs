"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { useCartStore } from "@/lib/stores/cart.store";
import { toggleWishlistAction } from "@/actions/cart.actions";
import { formatCurrency } from "@/lib/format";
import type { ProductDTO } from "@/types";

export function WishlistClient({
  initialProducts,
}: {
  initialProducts: ProductDTO[];
}) {
  const productIds = useWishlistStore((s) => s.productIds);
  const hasHydrated = useWishlistStore((s) => s.hasHydrated);
  const removeFromWishlist = useWishlistStore((s) => s.removeFromWishlist);
  const addItem = useCartStore((s) => s.addItem);

  const [removedIds, setRemovedIds] = useState<string[]>([]);
  const [addedId, setAddedId] = useState<string | null>(null);

  const visibleProducts = initialProducts.filter((p) => {
    if (removedIds.includes(p._id)) return false;
    if (hasHydrated) return productIds.includes(p._id);
    return true;
  });

  async function handleRemove(productId: string) {
    removeFromWishlist(productId);
    setRemovedIds((prev) => [...prev, productId]);
    await toggleWishlistAction(productId);
  }

  function handleMoveToCart(product: ProductDTO) {
    if (product.stock <= 0) return;
    addItem({
      productId: product._id,
      name: product.name,
      price: product.price,
      image: product.images[0] || "/images/velora-logo.svg",
      variant: product.variants[0] || "Standard",
      stock: product.stock,
      quantity: 1,
    });
    setAddedId(product._id);
    setTimeout(() => setAddedId(null), 1800);
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-[#E6DFD3] pb-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#B85D3B]">
          Saved Pieces
        </p>
        <h1 className="font-editorial text-3xl font-semibold text-zinc-900 mt-1">
          My Wishlist
        </h1>
      </div>

      {visibleProducts.length === 0 ? (
        <div className="rounded-2xl border border-[#E6DFD3] bg-white p-12 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F2ECE1] text-[#B85D3B]">
            <Heart className="h-5 w-5" />
          </div>
          <h2 className="font-editorial text-2xl font-semibold text-zinc-900">
            Your wishlist is empty
          </h2>
          <p className="text-sm text-zinc-600">
            Tap the heart icon on any product to save it here for later.
          </p>
          <Link
            href="/products"
            className="inline-block rounded-full bg-[#18181B] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#B85D3B]"
          >
            Browse Collection
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleProducts.map((product) => (
            <div
              key={product._id}
              className="rounded-2xl border border-[#E6DFD3] bg-white overflow-hidden flex flex-col"
            >
              <Link
                href={`/products/${product._id}`}
                className="relative aspect-[4/3] bg-[#F2ECE1]"
              >
                <Image
                  src={product.images[0] || "/images/velora-logo.svg"}
                  alt={product.name}
                  fill
                  className="object-cover"
                />
              </Link>
              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-zinc-500 font-semibold">
                    {product.brand}
                  </p>
                  <Link
                    href={`/products/${product._id}`}
                    className="font-editorial text-lg font-semibold text-zinc-900 hover:text-[#B85D3B] line-clamp-1"
                  >
                    {product.name}
                  </Link>
                  <p className="font-mono text-sm font-bold text-zinc-900 mt-1">
                    {formatCurrency(product.price)}
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    disabled={product.stock <= 0}
                    onClick={() => handleMoveToCart(product)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#18181B] px-3 py-2 text-xs font-semibold text-white hover:bg-[#B85D3B] disabled:bg-zinc-200 disabled:text-zinc-500 transition-colors"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" />
                    {product.stock <= 0
                      ? "Out of Stock"
                      : addedId === product._id
                      ? "Added!"
                      : "Add to Bag"}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRemove(product._id)}
                    aria-label={`Remove ${product.name} from wishlist`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-rose-200 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
