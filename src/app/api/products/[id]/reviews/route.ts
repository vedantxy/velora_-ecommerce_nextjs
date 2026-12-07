import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-helpers";
import { getProductById } from "@/lib/services/product.service";
import { getProductReviews } from "@/lib/services/review.service";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const product = await getProductById(id, false);
    if (!product) {
      return NextResponse.json(
        { success: false, message: "Product not found." },
        { status: 404 }
      );
    }

    const reviews = await getProductReviews(id);
    return NextResponse.json({ success: true, reviews }, { status: 200 });
  } catch (err) {
    return handleApiError(err);
  }
}
