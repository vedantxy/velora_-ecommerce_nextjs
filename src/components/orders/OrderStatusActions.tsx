"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  getAllowedNextTransitions,
  type StatusTransitionRule,
} from "@/lib/order-status";
import { updateOrderStatusAction } from "@/actions/order.actions";
import type { OrderStatus, UserRole } from "@/types";

interface OrderStatusActionsProps {
  orderId: string;
  currentStatus: OrderStatus;
  role: UserRole;
  deliveredAt?: string | null;
}

export function OrderStatusActions({
  orderId,
  currentStatus,
  role,
  deliveredAt,
}: OrderStatusActionsProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [selectedRule, setSelectedRule] = useState<StatusTransitionRule | null>(null);
  const [reason, setReason] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);

  const allowedRules = getAllowedNextTransitions(currentStatus, role, deliveredAt);

  if (allowedRules.length === 0) {
    return null;
  }

  function handleConfirm() {
    if (!selectedRule) return;
    setFeedback(null);

    if (selectedRule.requiresReason && reason.trim().length < 3) {
      setFeedback({
        type: "error",
        text: "Please enter a brief reason (at least 3 characters).",
      });
      return;
    }

    startTransition(async () => {
      const res = await updateOrderStatusAction(
        orderId,
        selectedRule.to,
        reason.trim() || undefined
      );
      if (res.success) {
        setSelectedRule(null);
        setReason("");
        setFeedback({ type: "success", text: res.message });
        router.refresh();
      } else {
        setFeedback({ type: "error", text: res.message });
      }
    });
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2.5">
        {allowedRules.map((rule) => {
          const btnStyle =
            rule.tone === "primary"
              ? "bg-indigo-600 text-white hover:bg-indigo-700"
              : rule.tone === "warning"
              ? "bg-amber-600 text-white hover:bg-amber-700"
              : "border border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-100";

          return (
            <button
              key={rule.to}
              type="button"
              disabled={isPending}
              onClick={() => {
                setSelectedRule(rule);
                setReason("");
                setFeedback(null);
              }}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors disabled:opacity-50 ${btnStyle}`}
            >
              {rule.label}
            </button>
          );
        })}
      </div>

      {selectedRule && (
        <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4 space-y-3">
          <p className="text-sm font-semibold text-zinc-900">
            Confirm: {selectedRule.label}
          </p>
          <p className="text-xs text-zinc-600">
            {selectedRule.requiresReason
              ? "A reason is required for this status update and will be recorded in the order timeline."
              : "Are you sure you want to proceed with this order status update?"}
          </p>

          <div>
            <label
              htmlFor="status-reason"
              className="block text-xs font-medium text-zinc-700 mb-1"
            >
              {selectedRule.requiresReason ? "Reason (Required)" : "Note (Optional)"}
            </label>
            <textarea
              id="status-reason"
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={
                selectedRule.requiresReason
                  ? "Enter reason..."
                  : "Optional note for timeline..."
              }
              className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isPending}
              onClick={handleConfirm}
              className="rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-700 disabled:opacity-50"
            >
              {isPending ? "Updating..." : "Confirm Update"}
            </button>
            <button
              type="button"
              disabled={isPending}
              onClick={() => setSelectedRule(null)}
              className="rounded-xl border border-zinc-300 bg-white px-4 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-100"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {feedback && (
        <div
          role="alert"
          className={`rounded-xl px-3.5 py-2 text-xs font-medium ${
            feedback.type === "success"
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-rose-50 text-rose-800 border border-rose-200"
          }`}
        >
          {feedback.text}
        </div>
      )}
    </div>
  );
}
