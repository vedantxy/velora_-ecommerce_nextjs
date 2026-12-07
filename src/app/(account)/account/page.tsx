import Link from "next/link";
import { requireUserOrRedirect } from "@/lib/auth-helpers";
import { listUserOrders } from "@/lib/services/order.service";
import { getUserWishlistIds } from "@/lib/services/wishlist.service";
import { getUserCart } from "@/lib/services/cart.service";

export const dynamic = "force-dynamic";

export default async function AccountProfilePage() {
  const user = await requireUserOrRedirect("/account");
  const [orders, wishlistIds, cartItems] = await Promise.all([
    listUserOrders(user.id),
    getUserWishlistIds(user.id),
    getUserCart(user.id),
  ]);

  return (
    <div className="space-y-6">
      <div className="border-b border-[#E6DFD3] pb-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#B85D3B]">
          Profile Overview
        </p>
        <h1 className="font-editorial text-3xl font-semibold text-zinc-900 mt-1">
          Welcome, {user.name}
        </h1>
      </div>

      <div className="rounded-2xl border border-[#E6DFD3] bg-white p-6 space-y-4">
        <div className="grid sm:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-xs uppercase tracking-wider text-zinc-400 font-semibold">
              Full Name
            </p>
            <p className="mt-1 font-medium text-zinc-900">{user.name}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-zinc-400 font-semibold">
              Email Address
            </p>
            <p className="mt-1 font-medium text-zinc-900">{user.email}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-zinc-400 font-semibold">
              Account Role
            </p>
            <span className="mt-1 inline-flex rounded-full bg-[#F2ECE1] px-3 py-0.5 text-xs font-semibold text-zinc-800">
              {user.role}
            </span>
          </div>
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <Link
          href="/orders"
          className="rounded-2xl border border-[#E6DFD3] bg-white p-5 hover:border-[#B85D3B] transition-colors"
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Total Orders
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-zinc-900">
            {orders.length}
          </p>
          <p className="mt-1 text-xs text-[#B85D3B] font-medium">
            View order history &rarr;
          </p>
        </Link>

        <Link
          href="/wishlist"
          className="rounded-2xl border border-[#E6DFD3] bg-white p-5 hover:border-[#B85D3B] transition-colors"
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Saved Wishlist
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-zinc-900">
            {wishlistIds.length}
          </p>
          <p className="mt-1 text-xs text-[#B85D3B] font-medium">
            Manage saved items &rarr;
          </p>
        </Link>

        <Link
          href="/cart"
          className="rounded-2xl border border-[#E6DFD3] bg-white p-5 hover:border-[#B85D3B] transition-colors"
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Bag Items
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-zinc-900">
            {cartItems.reduce((sum, i) => sum + i.quantity, 0)}
          </p>
          <p className="mt-1 text-xs text-[#B85D3B] font-medium">
            Go to shopping bag &rarr;
          </p>
        </Link>
      </div>
    </div>
  );
}
