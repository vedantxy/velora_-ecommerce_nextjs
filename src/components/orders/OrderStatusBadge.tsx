import { STATUS_DISPLAY } from "@/lib/order-status";
import type { OrderStatus } from "@/types";

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const meta = STATUS_DISPLAY[status] ?? {
    label: status,
    badgeClass: "bg-zinc-100 text-zinc-800 border-zinc-200",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
    >
      {meta.label}
    </span>
  );
}
