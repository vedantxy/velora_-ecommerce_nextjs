import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth-helpers";
import { handleApiError, parseJsonBody } from "@/lib/api-helpers";
import { createProduct, listProducts } from "@/lib/services/product.service";
import { productApiSchema } from "@/lib/validations/product";
import { zodToFieldErrors } from "@/lib/validations/helpers";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const result = await listProducts({
      search: searchParams.get("search") ?? undefined,
      category: searchParams.get("category") ?? undefined,
      subCategory: searchParams.get("subCategory") ?? undefined,
      brand: searchParams.get("brand") ?? undefined,
      minPrice: searchParams.get("minPrice")
        ? Number(searchParams.get("minPrice"))
        : undefined,
      maxPrice: searchParams.get("maxPrice")
        ? Number(searchParams.get("maxPrice"))
        : undefined,
      sort: searchParams.get("sort") ?? undefined,
      page: searchParams.get("page") ? Number(searchParams.get("page")) : 1,
      limit: searchParams.get("limit") ? Number(searchParams.get("limit")) : 12,
    });

    return NextResponse.json({ success: true, ...result }, { status: 200 });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const body = await parseJsonBody(req);

    const parsed = productApiSchema.safeParse(body);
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

    const created = await createProduct(parsed.data);
    revalidateTag("products", "max");
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath("/categories");
    revalidatePath("/admin/products");

    return NextResponse.json(
      { success: true, product: created },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
