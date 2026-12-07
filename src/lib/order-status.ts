import type { OrderStatus, UserRole } from "@/types";

export const ORDER_STATUSES: readonly OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REJECTED",
  "RETURN_REQUESTED",
  "RETURNED",
  "RETURN_REJECTED",
] as const;

export const TERMINAL_STATUSES: readonly OrderStatus[] = [
  "CANCELLED",
  "REJECTED",
  "RETURNED",
  "RETURN_REJECTED",
] as const;

export const RETURN_WINDOW_DAYS = 7;

export interface StatusTransitionRule {
  to: OrderStatus;
  allowedRoles: readonly UserRole[];
  requiresReason: boolean;
  label: string;
  adminLabel?: string;
  tone: "primary" | "danger" | "warning" | "neutral";
}

/**
 * Single source of truth for all order status transitions.
 * Used on both the server (authoritative validation) and UI (allowed action buttons).
 */
export const ORDER_TRANSITIONS: Record<OrderStatus, readonly StatusTransitionRule[]> = {
  PENDING: [
    {
      to: "CONFIRMED",
      allowedRoles: ["ADMIN"],
      requiresReason: false,
      label: "Confirm Order",
      tone: "primary",
    },
    {
      to: "REJECTED",
      allowedRoles: ["ADMIN"],
      requiresReason: true,
      label: "Reject Order",
      tone: "danger",
    },
    {
      to: "CANCELLED",
      allowedRoles: ["USER", "ADMIN"],
      requiresReason: true,
      label: "Cancel Order",
      tone: "danger",
    },
  ],
  CONFIRMED: [
    {
      to: "SHIPPED",
      allowedRoles: ["ADMIN"],
      requiresReason: false,
      label: "Mark Shipped",
      tone: "primary",
    },
    {
      to: "REJECTED",
      allowedRoles: ["ADMIN"],
      requiresReason: true,
      label: "Reject Order",
      tone: "danger",
    },
    {
      to: "CANCELLED",
      allowedRoles: ["USER", "ADMIN"],
      requiresReason: true,
      label: "Cancel Order",
      tone: "danger",
    },
  ],
  SHIPPED: [
    {
      to: "DELIVERED",
      allowedRoles: ["ADMIN"],
      requiresReason: false,
      label: "Mark Delivered",
      tone: "primary",
    },
  ],
  DELIVERED: [
    {
      to: "RETURN_REQUESTED",
      allowedRoles: ["USER"],
      requiresReason: true,
      label: "Request Return",
      tone: "warning",
    },
  ],
  RETURN_REQUESTED: [
    {
      to: "RETURNED",
      allowedRoles: ["ADMIN"],
      requiresReason: false,
      label: "Approve Return",
      tone: "primary",
    },
    {
      to: "RETURN_REJECTED",
      allowedRoles: ["ADMIN"],
      requiresReason: true,
      label: "Reject Return",
      tone: "danger",
    },
  ],
  CANCELLED: [],
  REJECTED: [],
  RETURNED: [],
  RETURN_REJECTED: [],
};

export function isReturnWindowOpen(
  deliveredAt?: string | Date | null,
  now: Date = new Date()
): boolean {
  if (!deliveredAt) return false;
  const deliveredDate = typeof deliveredAt === "string" ? new Date(deliveredAt) : deliveredAt;
  if (Number.isNaN(deliveredDate.getTime())) return false;
  const diffMs = now.getTime() - deliveredDate.getTime();
  const maxMs = RETURN_WINDOW_DAYS * 24 * 60 * 60 * 1000;
  return diffMs >= 0 && diffMs <= maxMs;
}

export function getAllowedNextTransitions(
  currentStatus: OrderStatus,
  role: UserRole,
  deliveredAt?: string | Date | null
): StatusTransitionRule[] {
  const rules = ORDER_TRANSITIONS[currentStatus] ?? [];
  return rules.filter((rule) => {
    if (!rule.allowedRoles.includes(role)) return false;
    if (rule.to === "RETURN_REQUESTED") {
      return isReturnWindowOpen(deliveredAt);
    }
    return true;
  });
}

export function validateOrderTransition(params: {
  currentStatus: OrderStatus;
  targetStatus: OrderStatus;
  role: UserRole;
  deliveredAt?: string | Date | null;
  reason?: string;
}): { valid: true; rule: StatusTransitionRule } | { valid: false; error: string } {
  const { currentStatus, targetStatus, role, deliveredAt, reason } = params;
  const rules = ORDER_TRANSITIONS[currentStatus] ?? [];
  const rule = rules.find((r) => r.to === targetStatus);

  if (!rule) {
    return {
      valid: false,
      error: `Transition from ${currentStatus} to ${targetStatus} is not allowed.`,
    };
  }

  if (!rule.allowedRoles.includes(role)) {
    return {
      valid: false,
      error: `Role ${role} is not permitted to transition order to ${targetStatus}.`,
    };
  }

  if (targetStatus === "RETURN_REQUESTED" && !isReturnWindowOpen(deliveredAt)) {
    return {
      valid: false,
      error: `Return window (${RETURN_WINDOW_DAYS} days from delivery) has expired.`,
    };
  }

  if (rule.requiresReason && (!reason || reason.trim().length < 3)) {
    return {
      valid: false,
      error: `Please provide a reason (at least 3 characters) to ${rule.label.toLowerCase()}.`,
    };
  }

  return { valid: true, rule };
}

export const STATUS_DISPLAY: Record<
  OrderStatus,
  { label: string; badgeClass: string; description: string }
> = {
  PENDING: {
    label: "Pending",
    badgeClass: "bg-amber-100 text-amber-800 border-amber-200",
    description: "Order placed and awaiting store confirmation.",
  },
  CONFIRMED: {
    label: "Confirmed",
    badgeClass: "bg-sky-100 text-sky-800 border-sky-200",
    description: "Order accepted and being prepared for dispatch.",
  },
  SHIPPED: {
    label: "Shipped",
    badgeClass: "bg-indigo-100 text-indigo-800 border-indigo-200",
    description: "Handed over to courier and in transit.",
  },
  DELIVERED: {
    label: "Delivered",
    badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
    description: "Delivered to customer (COD settled).",
  },
  CANCELLED: {
    label: "Cancelled",
    badgeClass: "bg-stone-200 text-stone-700 border-stone-300",
    description: "Cancelled prior to shipment; stock restored.",
  },
  REJECTED: {
    label: "Rejected",
    badgeClass: "bg-rose-100 text-rose-800 border-rose-200",
    description: "Rejected by store administration; stock restored.",
  },
  RETURN_REQUESTED: {
    label: "Return Requested",
    badgeClass: "bg-orange-100 text-orange-800 border-orange-200",
    description: "Customer requested a return within the 7-day window.",
  },
  RETURNED: {
    label: "Returned",
    badgeClass: "bg-purple-100 text-purple-800 border-purple-200",
    description: "Return approved and received; stock restored and refund logged.",
  },
  RETURN_REJECTED: {
    label: "Return Rejected",
    badgeClass: "bg-red-100 text-red-800 border-red-200",
    description: "Return request was declined by administration.",
  },
};

export const STOCK_RESTORING_STATUSES: readonly OrderStatus[] = [
  "CANCELLED",
  "REJECTED",
  "RETURNED",
];
