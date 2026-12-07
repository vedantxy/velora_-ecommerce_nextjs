"use client";

import { Heart } from "lucide-react";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { useCartStore } from "@/lib/stores/cart.store";
import { toggleWishlistAction } from "@/actions/cart.actions";

interface WishlistButtonProps {
  productId: string;
  size?: "sm" | "md";
  showLabel?: boolean;
}

export function WishlistButton({
  productId,
  size = "sm",
  showLabel = false,
}: WishlistButtonProps) {
  const hasHydrated = useWishlistStore((s) => s.hasHydrated);
  const productIds = useWishlistStore((s) => s.productIds);
  const toggleWishlist = useWishlistStore((s) => s.toggleWishlist);
  const syncedUserId = useCartStore((s) => s.syncedUserId);

  const active = hasHydrated && productIds.includes(productId);

  async function handleClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(productId);
    if (syncedUserId) {
      await toggleWishlistAction(productId);
    }
  }

  if (showLabel) {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-pressed={active}
        className={`inline-flex items-center justify-center gap-2 rounded-full border px-5 py-3 text-sm font-medium transition-colors ${
          active
            ? "border-[#B85D3B] bg-[#B85D3B]/10 text-[#B85D3B]"
            : "border-[#DFD5C5] bg-white text-zinc-800 hover:bg-[#F2ECE1]"
        }`}
      >
        <Heart className={`h-4 w-4 ${active ? "fill-[#B85D3B]" : ""}`} />
        {active ? "Saved in Wishlist" : "Save to Wishlist"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={active ? "Remove from wishlist" : "Add to wishlist"}
      aria-pressed={active}
      className={`inline-flex items-center justify-center rounded-full border bg-white/95 backdrop-blur-xs shadow-xs transition-all hover:scale-105 ${
        size === "md" ? "h-10 w-10" : "h-8 w-8"
      } ${
        active
          ? "border-[#B85D3B] text-[#B85D3B]"
          : "border-[#E6DFD3] text-zinc-600 hover:text-zinc-900"
      }`}
    >
      <Heart className={`h-4 w-4 ${active ? "fill-[#B85D3B]" : ""}`} />
    </button>
  );
}
