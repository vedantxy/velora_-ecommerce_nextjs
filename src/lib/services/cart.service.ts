import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Cart } from "@/models/Cart";
import { Product } from "@/models/Product";
import type { CartItemDTO } from "@/types";

export interface IncomingCartItem {
  productId: string;
  variant: string;
  quantity: number;
}

async function normalizeCartItems(
  rawItems: IncomingCartItem[]
): Promise<CartItemDTO[]> {
  if (!rawItems || rawItems.length === 0) {
    return [];
  }

  const validIds = Array.from(
    new Set(
      rawItems
        .map((i) => i.productId)
        .filter((id) => mongoose.Types.ObjectId.isValid(id))
    )
  );

  if (validIds.length === 0) {
    return [];
  }

  const products = await Product.find({
    _id: { $in: validIds },
    isActive: true,
  }).lean();

  const productMap = new Map(products.map((p) => [p._id.toString(), p]));
  const merged = new Map<string, CartItemDTO>();

  for (const item of rawItems) {
    const product = productMap.get(item.productId);
    if (!product || product.stock <= 0) {
      continue;
    }

    const variant =
      item.variant && item.variant.trim().length > 0
        ? item.variant.trim()
        : product.variants?.[0] || "Standard";

    const key = `${item.productId}::${variant}`;
    const existing = merged.get(key);
    const requestedQty = Math.max(1, Math.floor(Number(item.quantity) || 1));
    const combinedQty = (existing ? existing.quantity : 0) + requestedQty;
    const clampedQty = Math.min(combinedQty, product.stock);

    merged.set(key, {
      productId: product._id.toString(),
      name: product.name,
      price: Number(product.price),
      image: product.images?.[0] || "/images/velora-logo.svg",
      variant,
      quantity: clampedQty,
      stock: Number(product.stock),
    });
  }

  return Array.from(merged.values());
}

export async function getUserCart(userId: string): Promise<CartItemDTO[]> {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return [];
  }
  await connectToDatabase();

  const cart = await Cart.findOne({ user: userId }).lean();
  if (!cart || !cart.items.length) {
    return [];
  }

  const rawItems: IncomingCartItem[] = cart.items.map((item) => ({
    productId: item.product.toString(),
    variant: item.variant,
    quantity: item.quantity,
  }));

  const normalized = await normalizeCartItems(rawItems);

  // Persist cleaned items if anything changed (e.g., deleted/inactive product or stock drop)
  if (normalized.length !== cart.items.length) {
    await Cart.findOneAndUpdate(
      { user: userId },
      {
        $set: {
          items: normalized.map((i) => ({
            product: new mongoose.Types.ObjectId(i.productId),
            variant: i.variant,
            quantity: i.quantity,
          })),
        },
      }
    );
  }

  return normalized;
}

export async function replaceUserCart(
  userId: string,
  incomingItems: IncomingCartItem[]
): Promise<CartItemDTO[]> {
  await connectToDatabase();
  const normalized = await normalizeCartItems(incomingItems);

  await Cart.findOneAndUpdate(
    { user: userId },
    {
      $set: {
        user: new mongoose.Types.ObjectId(userId),
        items: normalized.map((i) => ({
          product: new mongoose.Types.ObjectId(i.productId),
          variant: i.variant,
          quantity: i.quantity,
        })),
      },
    },
    { upsert: true, new: true }
  );

  return normalized;
}

export async function mergeUserCart(
  userId: string,
  localItems: IncomingCartItem[]
): Promise<CartItemDTO[]> {
  await connectToDatabase();
  const existingCart = await Cart.findOne({ user: userId }).lean();

  const dbItems: IncomingCartItem[] = (existingCart?.items ?? []).map((item) => ({
    productId: item.product.toString(),
    variant: item.variant,
    quantity: item.quantity,
  }));

  // Combine DB items + local guest items; normalizeCartItems sums matching (productId, variant) capped at stock
  const merged = await normalizeCartItems([...dbItems, ...localItems]);

  await Cart.findOneAndUpdate(
    { user: userId },
    {
      $set: {
        user: new mongoose.Types.ObjectId(userId),
        items: merged.map((i) => ({
          product: new mongoose.Types.ObjectId(i.productId),
          variant: i.variant,
          quantity: i.quantity,
        })),
      },
    },
    { upsert: true, new: true }
  );

  return merged;
}

export async function clearUserCart(userId: string): Promise<void> {
  if (!mongoose.Types.ObjectId.isValid(userId)) return;
  await connectToDatabase();
  await Cart.findOneAndUpdate({ user: userId }, { $set: { items: [] } });
}
