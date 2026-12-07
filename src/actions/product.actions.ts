"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdmin, ServiceError } from "@/lib/auth-helpers";
import {
  createProduct,
  deleteProduct,
  updateProduct,
} from "@/lib/services/product.service";
import {
  parseCsvOrLines,
  productFormSchema,
  type ProductFormValues,
} from "@/lib/validations/product";
import { zodToFieldErrors } from "@/lib/validations/helpers";
import type { ActionResult, ProductDTO } from "@/types";

export async function createProductAction(
  values: ProductFormValues
): Promise<ActionResult<ProductDTO>> {
  try {
    await requireAdmin();

    const parsed = productFormSchema.safeParse(values);
    if (!parsed.success) {
      return {
        success: false,
        message: "Please fix the validation errors.",
        fieldErrors: zodToFieldErrors(parsed.error),
      };
    }

    const images = parseCsvOrLines(parsed.data.imagesText);
    const variants = parseCsvOrLines(parsed.data.variantsText);

    if (images.length === 0) {
      return {
        success: false,
        message: "At least one image URL is required.",
        fieldErrors: { imagesText: ["Provide at least one image URL or path."] },
      };
    }

    const created = await createProduct({
      name: parsed.data.name,
      description: parsed.data.description,
      price: parsed.data.price,
      stock: parsed.data.stock,
      category: parsed.data.category,
      subCategory: parsed.data.subCategory,
      brand: parsed.data.brand,
      images,
      variants: variants.length > 0 ? variants : ["Standard"],
      isActive: parsed.data.isActive,
    });

    revalidateTag("products", "max");
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath("/categories");
    revalidatePath("/admin");
    revalidatePath("/admin/products");

    return {
      success: true,
      message: "Product created successfully.",
      data: created,
    };
  } catch (err) {
    if (err instanceof ServiceError) {
      return { success: false, message: err.message };
    }
    return {
      success: false,
      message: "Failed to create product. Please try again.",
    };
  }
}

export async function updateProductAction(
  productId: string,
  values: ProductFormValues
): Promise<ActionResult<ProductDTO>> {
  try {
    await requireAdmin();

    const parsed = productFormSchema.safeParse(values);
    if (!parsed.success) {
      return {
        success: false,
        message: "Please fix the validation errors.",
        fieldErrors: zodToFieldErrors(parsed.error),
      };
    }

    const images = parseCsvOrLines(parsed.data.imagesText);
    const variants = parseCsvOrLines(parsed.data.variantsText);

    if (images.length === 0) {
      return {
        success: false,
        message: "At least one image URL is required.",
        fieldErrors: { imagesText: ["Provide at least one image URL or path."] },
      };
    }

    const updated = await updateProduct(productId, {
      name: parsed.data.name,
      description: parsed.data.description,
      price: parsed.data.price,
      stock: parsed.data.stock,
      category: parsed.data.category,
      subCategory: parsed.data.subCategory,
      brand: parsed.data.brand,
      images,
      variants: variants.length > 0 ? variants : ["Standard"],
      isActive: parsed.data.isActive,
    });

    revalidateTag("products", "max");
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${productId}`);
    revalidatePath("/categories");
    revalidatePath("/admin");
    revalidatePath("/admin/products");

    return {
      success: true,
      message: "Product updated successfully.",
      data: updated,
    };
  } catch (err) {
    if (err instanceof ServiceError) {
      return { success: false, message: err.message };
    }
    return {
      success: false,
      message: "Failed to update product. Please try again.",
    };
  }
}

export async function deleteProductAction(
  productId: string
): Promise<ActionResult<{ softDeleted: boolean }>> {
  try {
    await requireAdmin();
    const res = await deleteProduct(productId);

    revalidateTag("products", "max");
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${productId}`);
    revalidatePath("/categories");
    revalidatePath("/admin");
    revalidatePath("/admin/products");

    return {
      success: true,
      message: res.softDeleted
        ? "Product archived (inactive) because it belongs to existing orders."
        : "Product permanently deleted.",
      data: { softDeleted: res.softDeleted },
    };
  } catch (err) {
    if (err instanceof ServiceError) {
      return { success: false, message: err.message };
    }
    return {
      success: false,
      message: "Unable to delete product.",
    };
  }
}
