import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/auth-helpers";
import { getOrderById } from "@/lib/services/order.service";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";
import { OrderStatusTimeline } from "@/components/orders/OrderStatusTimeline";
import { OrderStatusActions } from "@/components/orders/OrderStatusActions";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await requireAdmin();
  const { id } = await params;
  const order = await getOrderById(id, admin);

  if (!order) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/admin/orders"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Orders
        </Link>
        <OrderStatusBadge status={order.status} />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              Admin Order Control
            </p>
            <h1 className="font-mono text-2xl font-bold text-slate-900 mt-1">
              {order.orderNumber}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Created {formatDateTime(order.createdAt)} · Method: {order.paymentMethod}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs uppercase text-slate-400 font-semibold">
              Order Total
            </p>
            <p className="font-mono text-2xl font-bold text-slate-900">
              {formatCurrency(order.total)}
            </p>
          </div>
        </div>

        {/* Allowed Admin Transitions Only */}
        <div className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-5 space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-700">
            Available Status Transitions
          </h2>
          <OrderStatusActions
            orderId={order._id}
            currentStatus={order.status}
            role="ADMIN"
            deliveredAt={order.deliveredAt}
          />
          {order.status === "CANCELLED" ||
          order.status === "REJECTED" ||
          order.status === "RETURNED" ||
          order.status === "RETURN_REJECTED" ? (
            <p className="text-xs text-slate-500">
              This order is in a terminal status. No further transitions are permitted.
            </p>
          ) : order.status === "DELIVERED" ? (
            <p className="text-xs text-slate-500">
              Awaiting customer action (customer may request a return within 7 days of delivery).
            </p>
          ) : null}
        </div>

        {/* Customer & Shipping */}
        <div className="grid sm:grid-cols-2 gap-6 text-sm">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-1">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Customer Information
            </h3>
            <p className="font-semibold text-slate-900">{order.user.name}</p>
            <p className="text-slate-600">{order.user.email}</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-1">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Shipping Address
            </h3>
            <p className="font-semibold text-slate-900">
              {order.shippingAddress.fullName}
            </p>
            <p className="text-slate-700">{order.shippingAddress.addressLine}</p>
            <p className="text-slate-700">
              {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
              {order.shippingAddress.pincode}
            </p>
            <p className="text-slate-600 pt-1">
              Phone: {order.shippingAddress.phone}
            </p>
          </div>
        </div>

        {/* Items */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            Order Items
          </h3>
          <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200">
            {order.items.map((item, idx) => (
              <div key={idx} className="flex items-center gap-4 p-4">
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-slate-900">
                    {item.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    Variant: {item.variant} · Qty: {item.quantity} · Unit:{" "}
                    {formatCurrency(item.price)}
                  </p>
                </div>
                <p className="font-mono text-sm font-bold text-slate-900">
                  {formatCurrency(item.price * item.quantity)}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Timeline */}
        <div className="space-y-4 pt-2">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            Audit Status Timeline
          </h3>
          <OrderStatusTimeline history={order.statusHistory} />
        </div>
      </div>
    </div>
  );
}
