import { z } from "zod";
import { ORDER_STATUSES } from "@/lib/order-status";

export const orderStatusUpdateSchema = z.object({
  targetStatus: z.enum(ORDER_STATUSES as [string, ...string[]]),
  reason: z.string().trim().max(500, "Reason cannot exceed 500 characters").optional(),
});

export type OrderStatusUpdateInput = z.infer<typeof orderStatusUpdateSchema>;
