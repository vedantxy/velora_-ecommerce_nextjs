import Link from "next/link";
import { requireAdmin } from "@/lib/auth-helpers";
import { listAdminOrders } from "@/lib/services/order.service";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";

export const dynamic = "force-dynamic";

const STATUS_TABS = [
  { key: "PENDING", label: "Pending" },
  { key: "ALL", label: "All Orders" },
  { key: "CONFIRMED", label: "Confirmed" },
  { key: "SHIPPED", label: "Shipped" },
  { key: "DELIVERED", label: "Delivered" },
  { key: "RETURN_REQUESTED", label: "Return Requested" },
  { key: "RETURNED", label: "Returned" },
  { key: "CANCELLED", label: "Cancelled" },
  { key: "REJECTED", label: "Rejected" },
];

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; search?: string; page?: string }>;
}) {
  await requireAdmin();
  const params = await searchParams;
  // Opens on Pending orders by default
  const status = params.status || "PENDING";
  const search = params.search || "";
  const page = Math.max(1, Number(params.page) || 1);

  const result = await listAdminOrders({ status, search, page, limit: 12 });

  function buildHref(nextStatus: string, nextPage = 1) {
    const qs = new URLSearchParams();
    qs.set("status", nextStatus);
    if (search) qs.set("search", search);
    if (nextPage > 1) qs.set("page", String(nextPage));
    return `/admin/orders?${qs.toString()}`;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Order Management
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Review incoming orders, advance fulfillment statuses, and process returns.
          </p>
        </div>

        <form action="/admin/orders" method="get" className="flex gap-2">
          <input type="hidden" name="status" value={status} />
          <input
            type="search"
            name="search"
            defaultValue={search}
            placeholder="Order # or customer email..."
            aria-label="Search orders by order number or customer email"
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-indigo-600 focus:outline-none w-60"
          />
          <button
            type="submit"
            className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700"
          >
            Search
          </button>
        </form>
      </div>

      {/* Status Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {STATUS_TABS.map((tab) => {
          const active = status === tab.key;
          return (
            <Link
              key={tab.key}
              href={buildHref(tab.key, 1)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? "bg-indigo-600 text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        {result.orders.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <p className="text-base font-semibold text-slate-800">
              No orders in this view
            </p>
            <p className="text-xs text-slate-500">
              Try switching to &ldquo;All Orders&rdquo; or clearing your search query.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3">Order Number</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Items</th>
                  <th className="px-5 py-3">Total</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {result.orders.map((order) => {
                  const itemCount = order.items.reduce(
                    (sum, i) => sum + i.quantity,
                    0
                  );
                  return (
                    <tr key={order._id} className="hover:bg-slate-50/80">
                      <td className="px-5 py-3.5 font-mono text-xs font-bold text-slate-900">
                        {order.orderNumber}
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="text-xs font-semibold text-slate-900">
                          {order.user.name}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {order.user.email}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600">
                        {formatDateTime(order.createdAt)}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-700">
                        {itemCount} item{itemCount === 1 ? "" : "s"}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs font-semibold text-slate-900">
                        {formatCurrency(order.total)}
                      </td>
                      <td className="px-5 py-3.5">
                        <OrderStatusBadge status={order.status} />
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Link
                          href={`/admin/orders/${order._id}`}
                          className="inline-flex rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-600 transition-colors"
                        >
                          Manage
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {result.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          {Array.from({ length: result.totalPages }, (_, i) => i + 1).map(
            (p) => (
              <Link
                key={p}
                href={buildHref(status, p)}
                className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-semibold ${
                  p === result.page
                    ? "bg-indigo-600 text-white"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                }`}
              >
                {p}
              </Link>
            )
          )}
        </div>
      )}
    </div>
  );
}
