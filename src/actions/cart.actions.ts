"use server";

import { requireUser, ServiceError } from "@/lib/auth-helpers";
import {
  mergeUserCart,
  replaceUserCart,
  type IncomingCartItem,
} from "@/lib/services/cart.service";
import {
  syncUserWishlist,
  toggleWishlistInDb,
} from "@/lib/services/wishlist.service";
import type { ActionResult, CartItemDTO } from "@/types";

export async function syncCartAfterLoginAction(
  localItems: IncomingCartItem[]
): Promise<ActionResult<{ items: CartItemDTO[]; userId: string }>> {
  try {
    const user = await requireUser();
    const merged = await mergeUserCart(user.id, localItems);
    return {
      success: true,
      message: "Cart synced with your account.",
      data: { items: merged, userId: user.id },
    };
  } catch (err) {
    if (err instanceof ServiceError) {
      return { success: false, message: err.message };
    }
    return { success: false, message: "Could not sync cart." };
  }
}

export async function updateCartInDbAction(
  items: IncomingCartItem[]
): Promise<ActionResult<CartItemDTO[]>> {
  try {
    const user = await requireUser();
    const saved = await replaceUserCart(user.id, items);
    return {
      success: true,
      message: "Cart updated.",
      data: saved,
    };
  } catch (err) {
    if (err instanceof ServiceError) {
      return { success: false, message: err.message };
    }
    return { success: false, message: "Could not update cart." };
  }
}

export async function syncWishlistAfterLoginAction(
  localIds: string[]
): Promise<ActionResult<string[]>> {
  try {
    const user = await requireUser();
    const merged = await syncUserWishlist(user.id, localIds);
    return {
      success: true,
      message: "Wishlist synced.",
      data: merged,
    };
  } catch (err) {
    if (err instanceof ServiceError) {
      return { success: false, message: err.message };
    }
    return { success: false, message: "Could not sync wishlist." };
  }
}

export async function toggleWishlistAction(
  productId: string
): Promise<ActionResult<string[]>> {
  try {
    const user = await requireUser();
    const ids = await toggleWishlistInDb(user.id, productId);
    return {
      success: true,
      message: "Wishlist updated.",
      data: ids,
    };
  } catch (err) {
    if (err instanceof ServiceError) {
      return { success: false, message: err.message };
    }
    return { success: false, message: "Could not update wishlist." };
  }
}
