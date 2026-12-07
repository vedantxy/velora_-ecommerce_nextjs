"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser, ServiceError } from "@/lib/auth-helpers";
import {
  placeOrderFromCart,
  transitionOrderStatus,
} from "@/lib/services/order.service";
import {
  shippingAddressSchema,
  type ShippingAddressInput,
} from "@/lib/validations/checkout";
import { orderStatusUpdateSchema } from "@/lib/validations/order";
import { zodToFieldErrors } from "@/lib/validations/helpers";
import type { ActionResult, OrderDTO, OrderStatus } from "@/types";

export async function placeOrderAction(
  input: ShippingAddressInput
): Promise<ActionResult<OrderDTO>> {
  let createdOrderId: string | null = null;

  try {
    const user = await requireUser();

    const parsed = shippingAddressSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        message: "Please check your shipping address details.",
        fieldErrors: zodToFieldErrors(parsed.error),
      };
    }

    const order = await placeOrderFromCart(user, parsed.data);
    createdOrderId = order._id;

    revalidateTag("products", "max");
    revalidatePath("/products");
    revalidatePath("/orders");
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
  } catch (err) {
    if (err instanceof ServiceError) {
      return { success: false, message: err.message };
    }
    return {
      success: false,
      message: "Unable to place order. Please try again.",
    };
  }

  // redirect() MUST be called outside try/catch
  if (createdOrderId) {
    redirect(`/orders/${createdOrderId}/success`);
  }

  return { success: false, message: "Order creation failed." };
}

export async function updateOrderStatusAction(
  orderId: string,
  targetStatus: OrderStatus,
  reason?: string
): Promise<ActionResult<OrderDTO>> {
  try {
    const user = await requireUser();

    const parsed = orderStatusUpdateSchema.safeParse({ targetStatus, reason });
    if (!parsed.success) {
      return {
        success: false,
        message: "Invalid status update payload.",
        fieldErrors: zodToFieldErrors(parsed.error),
      };
    }

    const updated = await transitionOrderStatus({
      orderId,
      targetStatus: parsed.data.targetStatus as OrderStatus,
      actor: user,
      reason: parsed.data.reason,
    });

    revalidateTag("products", "max");
    revalidatePath("/orders");
    revalidatePath(`/orders/${orderId}`);
    revalidatePath("/products");
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${orderId}`);

    return {
      success: true,
      message: `Order status updated to ${updated.status}.`,
      data: updated,
    };
  } catch (err) {
    if (err instanceof ServiceError) {
      return { success: false, message: err.message };
    }
    return {
      success: false,
      message: "Could not update order status.",
    };
  }
}
