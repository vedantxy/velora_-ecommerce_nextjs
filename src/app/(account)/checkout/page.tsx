import Link from "next/link";
import { requireUserOrRedirect } from "@/lib/auth-helpers";
import { getUserCart } from "@/lib/services/cart.service";
import { calculateShippingFee } from "@/lib/format";
import { CheckoutClient } from "./CheckoutClient";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const user = await requireUserOrRedirect("/checkout");
  const cartItems = await getUserCart(user.id);

  if (cartItems.length === 0) {
    return (
      <div className="rounded-3xl border border-[#E6DFD3] bg-white p-12 text-center space-y-4">
        <h1 className="font-editorial text-3xl font-semibold text-zinc-900">
          Your Checkout Bag is Empty
        </h1>
        <p className="text-sm text-zinc-600 max-w-md mx-auto">
          If you just signed in with guest items, give it a moment to sync or
          return to your shopping bag.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <Link
            href="/cart"
            className="rounded-full border border-[#DFD5C5] bg-white px-5 py-2.5 text-xs font-semibold text-zinc-800 hover:bg-[#FAF7F2]"
          >
            Review Cart
          </Link>
          <Link
            href="/products"
            className="rounded-full bg-[#18181B] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#B85D3B]"
          >
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const shippingFee = calculateShippingFee(subtotal);
  const total = subtotal + shippingFee;

  return (
    <CheckoutClient
      defaultFullName={user.name}
      items={cartItems}
      subtotal={subtotal}
      shippingFee={shippingFee}
      total={total}
    />
  );
}
