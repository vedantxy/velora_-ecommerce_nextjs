import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { requireUserOrRedirect } from "@/lib/auth-helpers";
import { getOrderById } from "@/lib/services/order.service";
import { formatCurrency } from "@/lib/format";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";
import { ClearCartOnSuccess } from "./ClearCartOnSuccess";

export const dynamic = "force-dynamic";

export default async function OrderSuccessPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUserOrRedirect(`/orders/${id}/success`);
  const order = await getOrderById(id, user);

  if (!order) {
    notFound();
  }

  return (
    <div className="rounded-3xl border border-[#E6DFD3] bg-white p-8 sm:p-10 space-y-8">
      <ClearCartOnSuccess />

      <div className="text-center space-y-3 border-b border-[#F2ECE1] pb-6">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-[#1E4D3B]">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <p className="text-xs font-semibold uppercase tracking-widest text-[#1E4D3B]">
          Order Confirmed in Queue
        </p>
        <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-zinc-900">
          Thank you for your order
        </h1>
        <p className="text-sm text-zinc-600">
          Order Reference:{" "}
          <span className="font-mono font-bold text-zinc-900">
            {order.orderNumber}
          </span>
        </p>
        <div className="pt-1">
          <OrderStatusBadge status={order.status} />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-6 text-sm">
        <div className="rounded-2xl bg-[#FAF7F2] border border-[#E6DFD3] p-5 space-y-1">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">
            Delivering To
          </h2>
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

        <div className="rounded-2xl bg-[#FAF7F2] border border-[#E6DFD3] p-5 space-y-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">
            Items ({order.items.length})
          </h2>
          {order.items.map((item, i) => (
            <div key={i} className="flex justify-between gap-2 text-xs">
              <span className="text-zinc-700 truncate">
                {item.name} ({item.variant}) &times; {item.quantity}
              </span>
              <span className="font-mono font-semibold text-zinc-900">
                {formatCurrency(item.price * item.quantity)}
              </span>
            </div>
          ))}
          <div className="border-t border-[#DFD5C5] pt-2 flex justify-between font-bold text-zinc-900">
            <span>Total (Cash on Delivery)</span>
            <span className="font-mono">{formatCurrency(order.total)}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Link
          href={`/orders/${order._id}`}
          className="rounded-full bg-[#18181B] px-6 py-3 text-xs font-semibold text-white hover:bg-[#B85D3B] transition-colors"
        >
          View Order
        </Link>
        <Link
          href="/products"
          className="rounded-full border border-[#DFD5C5] bg-white px-6 py-3 text-xs font-semibold text-zinc-800 hover:bg-[#FAF7F2] transition-colors"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
