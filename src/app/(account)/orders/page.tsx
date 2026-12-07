import Link from "next/link";
import { requireUserOrRedirect } from "@/lib/auth-helpers";
import { listUserOrders } from "@/lib/services/order.service";
import { formatCurrency, formatDate } from "@/lib/format";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";

export const dynamic = "force-dynamic";

const FILTER_TABS = [
  { key: "all", label: "All Orders" },
  { key: "active", label: "Active" },
  { key: "delivered", label: "Delivered" },
  { key: "cancelled", label: "Cancelled" },
  { key: "returns", label: "Returns" },
];

export default async function MyOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>;
}) {
  const user = await requireUserOrRedirect("/orders");
  const { filter = "all" } = await searchParams;
  const orders = await listUserOrders(user.id, filter);

  return (
    <div className="space-y-6">
      <div className="border-b border-[#E6DFD3] pb-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#B85D3B]">
          Order History
        </p>
        <h1 className="font-editorial text-3xl font-semibold text-zinc-900 mt-1">
          My Orders
        </h1>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {FILTER_TABS.map((tab) => {
          const active = filter === tab.key;
          return (
            <Link
              key={tab.key}
              href={tab.key === "all" ? "/orders" : `/orders?filter=${tab.key}`}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? "bg-[#18181B] text-white"
                  : "border border-[#DFD5C5] bg-white text-zinc-700 hover:bg-[#F2ECE1]"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-[#E6DFD3] bg-white p-12 text-center space-y-3">
          <h2 className="font-editorial text-2xl font-semibold text-zinc-900">
            No orders found
          </h2>
          <p className="text-sm text-zinc-600">
            {filter === "all"
              ? "You haven't placed an order yet."
              : "No orders match this status filter."}
          </p>
          <Link
            href="/products"
            className="inline-block rounded-full bg-[#18181B] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#B85D3B]"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const itemCount = order.items.reduce((s, i) => s + i.quantity, 0);
            return (
              <Link
                key={order._id}
                href={`/orders/${order._id}`}
                className="block rounded-2xl border border-[#E6DFD3] bg-white p-5 hover:border-[#B85D3B] transition-colors"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-sm font-bold text-zinc-900">
                        {order.orderNumber}
                      </span>
                      <OrderStatusBadge status={order.status} />
                    </div>
                    <p className="text-xs text-zinc-500">
                      Placed on {formatDate(order.createdAt)} · {itemCount} item
                      {itemCount === 1 ? "" : "s"} · Cash on Delivery
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="font-mono text-base font-bold text-zinc-900">
                      {formatCurrency(order.total)}
                    </p>
                    <p className="text-xs font-semibold text-[#B85D3B] mt-0.5">
                      View Details &rarr;
                    </p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
