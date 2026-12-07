import { Suspense } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  IndianRupee,
  Package,
  RotateCcw,
  ShoppingCart,
  TrendingUp,
  Users,
} from "lucide-react";
import { requireAdmin } from "@/lib/auth-helpers";
import { getAdminDashboardStats } from "@/lib/services/stats.service";
import { formatCurrency, formatDate } from "@/lib/format";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";

export const dynamic = "force-dynamic";

async function DashboardAnalyticsContent() {
  const stats = await getAdminDashboardStats();

  const maxDailyRev = Math.max(
    1,
    ...stats.revenue.last7Days.map((d) => Math.max(0, d.amount))
  );

  return (
    <div className="space-y-8">
      {/* Revenue Ledger Cards */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            Revenue Ledger (COD Delivered &minus; Returned)
          </h2>
          <span className="text-xs text-slate-500">
            All-Time Net:{" "}
            <strong className="font-mono text-slate-900">
              {formatCurrency(stats.revenue.total)}
            </strong>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: "Today's Revenue",
              value: stats.revenue.today,
              tone: "text-emerald-700 bg-emerald-50 border-emerald-200",
            },
            {
              label: "Yesterday's Revenue",
              value: stats.revenue.yesterday,
              tone: "text-slate-800 bg-white border-slate-200",
            },
            {
              label: "This Week (Mon–Now)",
              value: stats.revenue.thisWeek,
              tone: "text-indigo-700 bg-indigo-50/70 border-indigo-200",
            },
            {
              label: "Last Week (Mon–Sun)",
              value: stats.revenue.lastWeek,
              tone: "text-slate-800 bg-white border-slate-200",
            },
          ].map((card) => (
            <div
              key={card.label}
              className={`rounded-2xl border p-5 space-y-2 ${card.tone}`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider opacity-80">
                  {card.label}
                </span>
                <IndianRupee className="h-4 w-4 opacity-60" />
              </div>
              <p className="font-mono text-2xl font-bold">
                {formatCurrency(card.value)}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Order Statistics Cards */}
      <section className="space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
          Order Pipeline Statistics
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            {
              label: "Total Orders",
              value: stats.orders.total,
              icon: ShoppingCart,
              href: "/admin/orders?status=ALL",
              color: "text-slate-900",
            },
            {
              label: "Pending",
              value: stats.orders.pending,
              icon: Clock,
              href: "/admin/orders?status=PENDING",
              color: "text-amber-600",
            },
            {
              label: "In Progress",
              value: stats.orders.inProgress,
              icon: TrendingUp,
              href: "/admin/orders?status=CONFIRMED",
              color: "text-indigo-600",
            },
            {
              label: "Delivered",
              value: stats.orders.delivered,
              icon: CheckCircle2,
              href: "/admin/orders?status=DELIVERED",
              color: "text-emerald-600",
            },
            {
              label: "Cancelled / Rejected",
              value: stats.orders.cancelledOrRejected,
              icon: AlertTriangle,
              href: "/admin/orders?status=CANCELLED",
              color: "text-rose-600",
            },
            {
              label: "Return Requests",
              value: stats.orders.returnRequested,
              icon: RotateCcw,
              href: "/admin/orders?status=RETURN_REQUESTED",
              color: "text-orange-600",
            },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <Link
                key={stat.label}
                href={stat.href}
                className="rounded-2xl border border-slate-200 bg-white p-4 hover:border-indigo-300 transition-colors"
              >
                <div className="flex items-center justify-between text-slate-400">
                  <Icon className={`h-4 w-4 ${stat.color}`} />
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </div>
                <p className={`mt-2 font-mono text-2xl font-bold ${stat.color}`}>
                  {stat.value}
                </p>
                <p className="mt-0.5 text-xs font-medium text-slate-600">
                  {stat.label}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 7-Day Revenue Chart + Catalog & Customer Totals */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                7-Day Net Revenue Trend
              </h3>
              <p className="text-xs text-slate-500">
                Daily ledger totals (Sales minus Refunds)
              </p>
            </div>
            <span className="font-mono text-xs font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full">
              This Month: {formatCurrency(stats.revenue.thisMonth)}
            </span>
          </div>

          <div className="grid grid-cols-7 gap-3 items-end h-44 pt-4">
            {stats.revenue.last7Days.map((day) => {
              const heightPct =
                day.amount > 0
                  ? Math.max(10, Math.round((day.amount / maxDailyRev) * 100))
                  : 4;
              return (
                <div
                  key={day.date}
                  className="flex flex-col items-center justify-end h-full gap-2"
                >
                  <span className="font-mono text-[10px] text-slate-500 truncate max-w-full">
                    {day.amount !== 0 ? formatCurrency(day.amount) : "₹0"}
                  </span>
                  <div className="w-full flex-1 flex items-end justify-center">
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full max-w-[42px] rounded-t-lg transition-all ${
                        day.amount > 0
                          ? "bg-indigo-600"
                          : day.amount < 0
                          ? "bg-rose-500"
                          : "bg-slate-200"
                      }`}
                    />
                  </div>
                  <span className="text-xs font-medium text-slate-600">
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Store Health Summary */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Active Products
              </p>
              <p className="mt-1 font-mono text-3xl font-bold text-slate-900">
                {stats.catalog.totalProducts}
              </p>
              <Link
                href="/admin/products"
                className="text-xs font-semibold text-indigo-600 hover:underline mt-1 inline-block"
              >
                Manage catalog &rarr;
              </Link>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <Package className="h-6 w-6" />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Registered Customers
              </p>
              <p className="mt-1 font-mono text-3xl font-bold text-slate-900">
                {stats.catalog.totalCustomers}
              </p>
              <Link
                href="/admin/users"
                className="text-xs font-semibold text-indigo-600 hover:underline mt-1 inline-block"
              >
                View customer directory &rarr;
              </Link>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <Users className="h-6 w-6" />
            </div>
          </div>
        </div>
      </div>

      {/* Recent Orders & Low Stock Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <h3 className="text-base font-bold text-slate-900">Recent Orders</h3>
            <Link
              href="/admin/orders?status=ALL"
              className="text-xs font-semibold text-indigo-600 hover:underline"
            >
              View all orders &rarr;
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3">Order</th>
                  <th className="px-6 py-3">Customer</th>
                  <th className="px-6 py-3">Date</th>
                  <th className="px-6 py-3">Total</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stats.recentOrders.map((order) => (
                  <tr key={order._id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3.5 font-mono text-xs font-bold">
                      <Link
                        href={`/admin/orders/${order._id}`}
                        className="text-indigo-600 hover:underline"
                      >
                        {order.orderNumber}
                      </Link>
                    </td>
                    <td className="px-6 py-3.5">
                      <p className="font-medium text-slate-900 text-xs">
                        {order.user.name}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {order.user.email}
                      </p>
                    </td>
                    <td className="px-6 py-3.5 text-xs text-slate-600">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="px-6 py-3.5 font-mono text-xs font-semibold">
                      {formatCurrency(order.total)}
                    </td>
                    <td className="px-6 py-3.5">
                      <OrderStatusBadge status={order.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock Alert */}
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <div className="border-b border-slate-200 px-6 py-4 flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">
              Low-Stock Alerts (&le; 5)
            </h3>
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
              {stats.catalog.lowStockProducts.length}
            </span>
          </div>
          <div className="divide-y divide-slate-100">
            {stats.catalog.lowStockProducts.length === 0 ? (
              <p className="p-6 text-xs text-slate-500">
                All active products are well stocked.
              </p>
            ) : (
              stats.catalog.lowStockProducts.map((item) => (
                <Link
                  key={item._id}
                  href={`/admin/products/${item._id}/edit`}
                  className="flex items-center justify-between px-6 py-3.5 hover:bg-slate-50"
                >
                  <div className="min-w-0 pr-3">
                    <p className="text-xs font-semibold text-slate-900 truncate">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-slate-500">{item.brand}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 font-mono text-xs font-bold ${
                      item.stock === 0
                        ? "bg-rose-100 text-rose-700"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {item.stock} left
                  </span>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default async function AdminDashboardPage() {
  await requireAdmin();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Operations Dashboard
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Real-time order pipeline, COD revenue ledger, and inventory alerts.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="space-y-4 animate-pulse">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-28 rounded-2xl border border-slate-200 bg-white"
                />
              ))}
            </div>
            <div className="h-64 rounded-2xl border border-slate-200 bg-white" />
          </div>
        }
      >
        <DashboardAnalyticsContent />
      </Suspense>
    </div>
  );
}
