import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Product } from "@/models/Product";
import { User } from "@/models/User";
import { serializeProduct } from "@/lib/services/serializers";
import type { ProductDTO } from "@/types";

export async function getUserWishlistIds(userId: string): Promise<string[]> {
  if (!mongoose.Types.ObjectId.isValid(userId)) return [];
  await connectToDatabase();
  const user = await User.findById(userId).select("wishlist").lean();
  if (!user?.wishlist) return [];
  return user.wishlist.map((id) => id.toString());
}

export async function syncUserWishlist(
  userId: string,
  productIds: string[]
): Promise<string[]> {
  if (!mongoose.Types.ObjectId.isValid(userId)) return [];
  await connectToDatabase();

  const user = await User.findById(userId).select("wishlist").lean();
  const existing = (user?.wishlist ?? []).map((id) => id.toString());
  const validIncoming = productIds.filter((id) =>
    mongoose.Types.ObjectId.isValid(id)
  );
  const mergedSet = Array.from(new Set([...existing, ...validIncoming]));

  // Keep only active existing products
  const activeProducts = await Product.find({
    _id: { $in: mergedSet },
    isActive: true,
  })
    .select("_id")
    .lean();

  const finalIds = activeProducts.map((p) => p._id.toString());
  await User.findByIdAndUpdate(userId, {
    $set: { wishlist: finalIds.map((id) => new mongoose.Types.ObjectId(id)) },
  });

  return finalIds;
}

export async function toggleWishlistInDb(
  userId: string,
  productId: string
): Promise<string[]> {
  if (
    !mongoose.Types.ObjectId.isValid(userId) ||
    !mongoose.Types.ObjectId.isValid(productId)
  ) {
    return [];
  }
  await connectToDatabase();

  const user = await User.findById(userId).select("wishlist");
  if (!user) return [];

  const exists = user.wishlist.some((id) => id.toString() === productId);
  if (exists) {
    user.wishlist = user.wishlist.filter((id) => id.toString() !== productId);
  } else {
    user.wishlist.push(new mongoose.Types.ObjectId(productId));
  }
  await user.save();
  return user.wishlist.map((id) => id.toString());
}

export async function getProductsByIds(ids: string[]): Promise<ProductDTO[]> {
  const validIds = ids.filter((id) => mongoose.Types.ObjectId.isValid(id));
  if (validIds.length === 0) return [];
  await connectToDatabase();
  const docs = await Product.find({
    _id: { $in: validIds },
    isActive: true,
  }).lean();
  return docs.map(serializeProduct);
}
