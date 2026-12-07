import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth-helpers";
import { handleApiError, parseJsonBody } from "@/lib/api-helpers";
import {
  deleteProduct,
  getProductById,
  updateProduct,
} from "@/lib/services/product.service";
import { productApiSchema } from "@/lib/validations/product";
import { zodToFieldErrors } from "@/lib/validations/helpers";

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
    return NextResponse.json({ success: true, product }, { status: 200 });
  } catch (err) {
    return handleApiError(err);
  }
}

async function handleUpdate(
  req: Request,
  context: { params: Promise<{ id: string }> },
  partial: boolean
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const body = await parseJsonBody(req);

    const schema = partial ? productApiSchema.partial() : productApiSchema;
    const parsed = schema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed.",
          fieldErrors: zodToFieldErrors(parsed.error),
        },
        { status: 400 }
      );
    }

    const updated = await updateProduct(id, parsed.data);
    revalidateTag("products", "max");
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);
    revalidatePath("/categories");
    revalidatePath("/admin/products");

    return NextResponse.json(
      { success: true, product: updated },
      { status: 200 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  return handleUpdate(req, context, false);
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  return handleUpdate(req, context, true);
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const res = await deleteProduct(id);

    revalidateTag("products", "max");
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);
    revalidatePath("/categories");
    revalidatePath("/admin/products");

    if (res.softDeleted) {
      return NextResponse.json(
        {
          success: true,
          softDeleted: true,
          message: "Product archived because it is referenced by existing orders.",
          product: res.product,
        },
        { status: 200 }
      );
    }

    return new NextResponse(null, { status: 204 });
  } catch (err) {
    return handleApiError(err);
  }
}
