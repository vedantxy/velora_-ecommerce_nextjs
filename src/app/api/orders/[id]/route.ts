import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { requireUser } from "@/lib/auth-helpers";
import { handleApiError, parseJsonBody } from "@/lib/api-helpers";
import {
  getOrderById,
  transitionOrderStatus,
} from "@/lib/services/order.service";
import { orderStatusUpdateSchema } from "@/lib/validations/order";
import { zodToFieldErrors } from "@/lib/validations/helpers";
import type { OrderStatus } from "@/types";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id } = await context.params;

    const order = await getOrderById(id, user);
    if (!order) {
      return NextResponse.json(
        { success: false, message: "Order not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, order }, { status: 200 });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id } = await context.params;
    const body = await parseJsonBody(req);

    const parsed = orderStatusUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid status payload.",
          fieldErrors: zodToFieldErrors(parsed.error),
        },
        { status: 400 }
      );
    }

    const updated = await transitionOrderStatus({
      orderId: id,
      targetStatus: parsed.data.targetStatus as OrderStatus,
      actor: user,
      reason: parsed.data.reason,
    });

    revalidateTag("products", "max");
    revalidatePath("/orders");
    revalidatePath(`/orders/${id}`);
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${id}`);

    return NextResponse.json({ success: true, order: updated }, { status: 200 });
  } catch (err) {
    return handleApiError(err);
  }
}
