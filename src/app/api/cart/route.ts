import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth-helpers";
import { handleApiError, parseJsonBody } from "@/lib/api-helpers";
import {
  getUserCart,
  mergeUserCart,
  replaceUserCart,
} from "@/lib/services/cart.service";
import { zodToFieldErrors } from "@/lib/validations/helpers";

const cartPayloadSchema = z.object({
  mode: z.enum(["merge", "replace"]).optional().default("replace"),
  items: z.array(
    z.object({
      productId: z.string().min(1),
      variant: z.string().default("Standard"),
      quantity: z.coerce.number().int().min(1),
    })
  ),
});

export async function GET() {
  try {
    const user = await requireUser();
    const items = await getUserCart(user.id);
    return NextResponse.json({ success: true, items }, { status: 200 });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(req: Request) {
  try {
    const user = await requireUser();
    const body = await parseJsonBody(req);

    const parsed = cartPayloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid cart payload.",
          fieldErrors: zodToFieldErrors(parsed.error),
        },
        { status: 400 }
      );
    }

    const items =
      parsed.data.mode === "merge"
        ? await mergeUserCart(user.id, parsed.data.items)
        : await replaceUserCart(user.id, parsed.data.items);

    return NextResponse.json({ success: true, items }, { status: 200 });
  } catch (err) {
    return handleApiError(err);
  }
}
