import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { requireUserOrRedirect } from "@/lib/auth-helpers";
import { getOrderById } from "@/lib/services/order.service";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { BackButton } from "@/components/store/BackButton";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";
import { OrderStatusTimeline } from "@/components/orders/OrderStatusTimeline";
import { OrderStatusActions } from "@/components/orders/OrderStatusActions";

export const dynamic = "force-dynamic";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUserOrRedirect(`/orders/${id}`);
  const order = await getOrderById(id, user);

  if (!order) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <BackButton label="Back to Orders" fallbackHref="/orders" />
        <OrderStatusBadge status={order.status} />
      </div>

      <div className="rounded-3xl border border-[#E6DFD3] bg-white p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#F2ECE1] pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#B85D3B]">
              Order Details
            </p>
            <h1 className="font-mono text-2xl font-bold text-zinc-900 mt-1">
              {order.orderNumber}
            </h1>
            <p className="text-xs text-zinc-500 mt-1">
              Placed {formatDateTime(order.createdAt)} · Payment:{" "}
              {order.paymentMethod}
            </p>
          </div>

          <div className="text-right">
            <p className="text-xs text-zinc-500 uppercase tracking-wider">
              Order Total
            </p>
            <p className="font-mono text-2xl font-bold text-zinc-900">
              {formatCurrency(order.total)}
            </p>
          </div>
        </div>

        {/* User Allowed Actions (Cancel or Return within 7 days) */}
        <OrderStatusActions
          orderId={order._id}
          currentStatus={order.status}
          role="USER"
          deliveredAt={order.deliveredAt}
        />

        {/* Items List */}
        <div className="space-y-3">
          <h2 className="font-editorial text-xl font-semibold text-zinc-900">
            Items Ordered
          </h2>
          <div className="divide-y divide-[#F2ECE1] rounded-2xl border border-[#E6DFD3]">
            {order.items.map((item, idx) => (
              <div
                key={`${item.product}-${idx}`}
                className="flex items-center gap-4 p-4"
              >
                <Link
                  href={`/products/${item.product}`}
                  className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-[#E6DFD3] bg-[#F2ECE1]"
                >
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-cover"
                  />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link
                    href={`/products/${item.product}`}
                    className="font-semibold text-sm text-zinc-900 hover:text-[#B85D3B]"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-zinc-500">
                    Variant: {item.variant} · Qty: {item.quantity}
                  </p>
                </div>
                <p className="font-mono text-sm font-semibold text-zinc-900">
                  {formatCurrency(item.price * item.quantity)}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Address & Totals */}
        <div className="grid sm:grid-cols-2 gap-6 pt-2">
          <div className="rounded-2xl bg-[#FAF7F2] border border-[#E6DFD3] p-5 space-y-1.5 text-sm">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">
              Shipping Address
            </h3>
            <p className="font-semibold text-zinc-900">
              {order.shippingAddress.fullName}
            </p>
            <p className="text-zinc-700">{order.shippingAddress.addressLine}</p>
            <p className="text-zinc-700">
              {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
              {order.shippingAddress.pincode}
            </p>
            <p className="text-zinc-600 pt-1">
              Phone: {order.shippingAddress.phone}
            </p>
          </div>

          <div className="rounded-2xl bg-[#FAF7F2] border border-[#E6DFD3] p-5 space-y-2 text-sm">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">
              Payment Summary
            </h3>
            <div className="flex justify-between text-zinc-600">
              <span>Subtotal</span>
              <span className="font-mono">{formatCurrency(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-zinc-600">
              <span>Shipping Fee</span>
              <span className="font-mono">
                {order.shippingFee === 0
                  ? "Free"
                  : formatCurrency(order.shippingFee)}
              </span>
            </div>
            <div className="border-t border-[#DFD5C5] pt-2 flex justify-between font-bold text-zinc-900">
              <span>Total (Cash on Delivery)</span>
              <span className="font-mono">{formatCurrency(order.total)}</span>
            </div>
          </div>
        </div>

        {/* Status Timeline */}
        <div className="pt-4 space-y-4">
          <h2 className="font-editorial text-xl font-semibold text-zinc-900">
            Order Timeline
          </h2>
          <OrderStatusTimeline history={order.statusHistory} />
        </div>
      </div>
    </div>
  );
}
