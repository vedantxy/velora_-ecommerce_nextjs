"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Minus, Plus, ShoppingBag } from "lucide-react";
import { useCartStore } from "@/lib/stores/cart.store";
import { WishlistButton } from "./WishlistButton";

interface ProductPurchasePanelProps {
  product: {
    _id: string;
    name: string;
    price: number;
    stock: number;
    image: string;
    variants: string[];
  };
}

export function ProductPurchasePanel({ product }: ProductPurchasePanelProps) {
  const variants =
    product.variants.length > 0 ? product.variants : ["Standard"];
  const [selectedVariant, setSelectedVariant] = useState(variants[0]);
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const addItem = useCartStore((s) => s.addItem);
  const outOfStock = product.stock <= 0;

  function handleDecrease() {
    setQuantity((q) => Math.max(1, q - 1));
  }

  function handleIncrease() {
    setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1));
  }

  function handleAddToCart() {
    if (outOfStock) return;
    addItem({
      productId: product._id,
      name: product.name,
      price: product.price,
      image: product.image,
      variant: selectedVariant,
      stock: product.stock,
      quantity,
    });
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 2200);
  }

  return (
    <div className="space-y-6">
      {/* Variant Selector */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
            Select Variant
          </span>
          <span className="text-xs font-medium text-zinc-700">
            {selectedVariant}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {variants.map((variant) => {
            const active = selectedVariant === variant;
            return (
              <button
                key={variant}
                type="button"
                onClick={() => setSelectedVariant(variant)}
                className={`rounded-full border px-4 py-2 text-xs font-semibold transition-all ${
                  active
                    ? "border-[#18181B] bg-[#18181B] text-white shadow-xs"
                    : "border-[#DFD5C5] bg-white text-zinc-700 hover:border-zinc-400"
                }`}
              >
                {variant}
              </button>
            );
          })}
        </div>
      </div>

      {/* Quantity Selector */}
      <div className="flex items-center gap-4">
        <span className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
          Quantity
        </span>
        <div className="inline-flex items-center rounded-full border border-[#DFD5C5] bg-white">
          <button
            type="button"
            onClick={handleDecrease}
            disabled={outOfStock || quantity <= 1}
            aria-label="Decrease quantity"
            className="flex h-9 w-9 items-center justify-center rounded-l-full text-zinc-700 hover:bg-[#FAF7F2] disabled:opacity-40"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span
            className="w-10 text-center font-mono text-sm font-semibold text-zinc-900"
            aria-live="polite"
          >
            {outOfStock ? 0 : quantity}
          </span>
          <button
            type="button"
            onClick={handleIncrease}
            disabled={outOfStock || quantity >= product.stock}
            aria-label="Increase quantity"
            className="flex h-9 w-9 items-center justify-center rounded-r-full text-zinc-700 hover:bg-[#FAF7F2] disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
        <span className="text-xs text-zinc-500">
          {outOfStock
            ? "Currently unavailable"
            : `${product.stock} available in stock`}
        </span>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3">
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={outOfStock}
          className={`flex-1 inline-flex items-center justify-center gap-2.5 rounded-full px-6 py-3.5 text-sm font-semibold transition-all ${
            outOfStock
              ? "cursor-not-allowed bg-zinc-200 text-zinc-500"
              : addedFeedback
              ? "bg-[#1E4D3B] text-white"
              : "bg-[#18181B] text-[#FAF7F2] hover:bg-[#B85D3B]"
          }`}
        >
          {addedFeedback ? (
            <>
              <Check className="h-4 w-4" />
              Added to Bag
            </>
          ) : (
            <>
              <ShoppingBag className="h-4 w-4" />
              {outOfStock ? "Out of Stock" : "Add to Cart"}
            </>
          )}
        </button>

        <WishlistButton productId={product._id} showLabel />
      </div>

      {addedFeedback && (
        <p className="text-xs text-[#1E4D3B] font-medium">
          Item added!{" "}
          <Link href="/cart" className="underline font-semibold">
            View Shopping Cart &rarr;
          </Link>
        </p>
      )}
    </div>
  );
}
