"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { useCartStore } from "@/lib/stores/cart.store";
import { useClientSession } from "@/hooks/useClientSession";
import {
  calculateShippingFee,
  formatCurrency,
  FREE_SHIPPING_THRESHOLD,
} from "@/lib/format";

export default function CartPage() {
  const router = useRouter();
  const { user } = useClientSession();
  const items = useCartStore((s) => s.items);
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const syncedUserId = useCartStore((s) => s.syncedUserId);
  const increaseQuantity = useCartStore((s) => s.increaseQuantity);
  const decreaseQuantity = useCartStore((s) => s.decreaseQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const clearCart = useCartStore((s) => s.clearCart);

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const shippingFee = calculateShippingFee(subtotal);
  const total = subtotal + shippingFee;

  function handleProceedToCheckout() {
    if (!user && !syncedUserId) {
      router.push("/login?callbackUrl=/checkout");
    } else {
      router.push("/checkout");
    }
  }

  if (!hasHydrated) {
    return (
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        <div className="h-10 w-48 rounded-xl bg-[#EFE7DA] animate-pulse" />
        <div className="h-64 rounded-3xl border border-[#E6DFD3] bg-white animate-pulse" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E6DFD3] pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#B85D3B]">
            Shopping Bag
          </p>
          <h1 className="font-editorial text-4xl font-semibold text-zinc-900 mt-1">
            Your Cart
          </h1>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition-colors"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear Cart
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="rounded-3xl border border-[#E6DFD3] bg-white p-14 text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F2ECE1] text-[#B85D3B]">
            <ShoppingBag className="h-6 w-6" />
          </div>
          <h2 className="font-editorial text-2xl font-semibold text-zinc-900">
            Your bag is empty
          </h2>
          <p className="text-sm text-zinc-600 max-w-md mx-auto">
            Explore our curated electronics, outerwear, lighting, and timepieces
            to start building your order.
          </p>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 rounded-full bg-[#18181B] px-6 py-3 text-xs font-semibold text-white hover:bg-[#B85D3B] transition-colors"
          >
            Continue Shopping
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_360px] items-start">
          {/* Cart Items */}
          <div className="space-y-4">
            {items.map((item) => (
              <div
                key={`${item.productId}::${item.variant}`}
                className="flex flex-col sm:flex-row items-start sm:items-center gap-4 rounded-2xl border border-[#E6DFD3] bg-white p-4 sm:p-5"
              >
                <Link
                  href={`/products/${item.productId}`}
                  className="relative h-24 w-28 shrink-0 overflow-hidden rounded-xl border border-[#E6DFD3] bg-[#F2ECE1]"
                >
                  <Image
                    src={item.image || "/images/velora-logo.svg"}
                    alt={item.name}
                    fill
                    className="object-cover"
                  />
                </Link>

                <div className="flex-1 min-w-0 space-y-1">
                  <Link
                    href={`/products/${item.productId}`}
                    className="font-editorial text-lg font-semibold text-zinc-900 hover:text-[#B85D3B] line-clamp-1"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-zinc-500">
                    Variant: <span className="font-medium text-zinc-700">{item.variant}</span>
                  </p>
                  <p className="font-mono text-sm font-semibold text-zinc-800">
                    {formatCurrency(item.price)} each
                  </p>
                </div>

                <div className="flex items-center gap-4 self-end sm:self-center">
                  <div className="inline-flex items-center rounded-full border border-[#DFD5C5] bg-[#FAF7F2]">
                    <button
                      type="button"
                      onClick={() => decreaseQuantity(item.productId, item.variant)}
                      disabled={item.quantity <= 1}
                      aria-label={`Decrease quantity of ${item.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-l-full text-zinc-700 hover:bg-white disabled:opacity-40"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-8 text-center font-mono text-xs font-semibold">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => increaseQuantity(item.productId, item.variant)}
                      disabled={item.quantity >= item.stock}
                      aria-label={`Increase quantity of ${item.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-r-full text-zinc-700 hover:bg-white disabled:opacity-40"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="text-right min-w-[84px]">
                    <p className="font-mono text-sm font-bold text-zinc-900">
                      {formatCurrency(item.price * item.quantity)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeItem(item.productId, item.variant)}
                    aria-label={`Remove ${item.name}`}
                    className="p-2 text-zinc-400 hover:text-rose-600 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <aside className="rounded-3xl border border-[#E6DFD3] bg-white p-6 space-y-5 sticky top-24">
            <h2 className="font-editorial text-2xl font-semibold text-zinc-900 border-b border-[#F2ECE1] pb-3">
              Order Summary
            </h2>

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between text-zinc-600">
                <span>Subtotal</span>
                <span className="font-mono font-medium text-zinc-900">
                  {formatCurrency(subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-zinc-600">
                <span>Shipping Fee</span>
                <span className="font-mono font-medium text-zinc-900">
                  {shippingFee === 0 ? "Free" : formatCurrency(shippingFee)}
                </span>
              </div>
              {subtotal > 0 && subtotal < FREE_SHIPPING_THRESHOLD && (
                <p className="text-xs text-[#B85D3B]">
                  Add {formatCurrency(FREE_SHIPPING_THRESHOLD - subtotal)} more
                  for complimentary delivery.
                </p>
              )}
              <div className="border-t border-[#E6DFD3] pt-3 flex justify-between text-base font-bold text-zinc-900">
                <span>Estimated Total</span>
                <span className="font-mono">{formatCurrency(total)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleProceedToCheckout}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#18181B] py-3.5 text-sm font-semibold text-white hover:bg-[#B85D3B] transition-colors"
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </button>

            <p className="text-[11px] text-center text-zinc-500">
              {user || syncedUserId
                ? "Your cart is synced with your account."
                : "Guest cart saved locally. You will sign in before placing your order."}
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}
