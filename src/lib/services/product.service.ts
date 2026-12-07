import mongoose from "mongoose";
import { unstable_cache } from "next/cache";
import { connectToDatabase } from "@/lib/mongodb";
import { Product } from "@/models/Product";
import { Order } from "@/models/Order";
import { ServiceError } from "@/lib/auth-helpers";
import { serializeProduct } from "@/lib/services/serializers";
import type { ProductDTO } from "@/types";

export interface ProductFilterParams {
  search?: string;
  category?: string;
  subCategory?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  page?: number;
  limit?: number;
  includeInactive?: boolean;
}

export interface ProductListResult {
  products: ProductDTO[];
  total: number;
  page: number;
  totalPages: number;
  limit: number;
}

export interface CategoryTreeItem {
  category: string;
  subCategories: string[];
  count: number;
}

export interface CatalogFacets {
  categories: CategoryTreeItem[];
  brands: string[];
  minPrice: number;
  maxPrice: number;
}

export async function listProducts(
  params: ProductFilterParams = {}
): Promise<ProductListResult> {
  await connectToDatabase();

  const page = Math.max(1, Number(params.page) || 1);
  const limit = Math.min(48, Math.max(1, Number(params.limit) || 12));
  const skip = (page - 1) * limit;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const query: Record<string, any> = {};

  if (!params.includeInactive) {
    query.isActive = true;
  }

  if (params.category) {
    query.category = params.category.toLowerCase().trim();
  }

  if (params.subCategory) {
    query.subCategory = params.subCategory.toLowerCase().trim();
  }

  if (params.brand) {
    query.brand = new RegExp(`^${escapeRegex(params.brand.trim())}$`, "i");
  }

  if (
    params.minPrice !== undefined &&
    !Number.isNaN(Number(params.minPrice))
  ) {
    query.price = { ...query.price, $gte: Number(params.minPrice) };
  }

  if (
    params.maxPrice !== undefined &&
    !Number.isNaN(Number(params.maxPrice)) &&
    Number(params.maxPrice) > 0
  ) {
    query.price = { ...query.price, $lte: Number(params.maxPrice) };
  }

  if (params.search && params.search.trim().length > 0) {
    const regex = new RegExp(escapeRegex(params.search.trim()), "i");
    query.$or = [
      { name: regex },
      { description: regex },
      { brand: regex },
      { category: regex },
      { subCategory: regex },
    ];
  }

  let sortObj: Record<string, 1 | -1> = { createdAt: -1 };
  switch (params.sort) {
    case "price-asc":
      sortObj = { price: 1, createdAt: -1 };
      break;
    case "price-desc":
      sortObj = { price: -1, createdAt: -1 };
      break;
    case "rating":
      sortObj = { rating: -1, numReviews: -1 };
      break;
    case "newest":
    default:
      sortObj = { createdAt: -1 };
      break;
  }

  const [docs, total] = await Promise.all([
    Product.find(query).sort(sortObj).skip(skip).limit(limit).lean(),
    Product.countDocuments(query),
  ]);

  return {
    products: docs.map(serializeProduct),
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
    limit,
  };
}

export const getCatalogFacets = unstable_cache(
  async (): Promise<CatalogFacets> => {
    await connectToDatabase();

    const [catAgg, brands, priceAgg] = await Promise.all([
      Product.aggregate([
        { $match: { isActive: true } },
        {
          $group: {
            _id: "$category",
            subCategories: { $addToSet: "$subCategory" },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Product.distinct("brand", { isActive: true }),
      Product.aggregate([
        { $match: { isActive: true } },
        {
          $group: {
            _id: null,
            minPrice: { $min: "$price" },
            maxPrice: { $max: "$price" },
          },
        },
      ]),
    ]);

    return {
      categories: catAgg.map((c) => ({
        category: c._id as string,
        subCategories: (c.subCategories as string[]).sort(),
        count: c.count as number,
      })),
      brands: (brands as string[]).sort((a, b) => a.localeCompare(b)),
      minPrice: priceAgg[0]?.minPrice ?? 0,
      maxPrice: priceAgg[0]?.maxPrice ?? 100000,
    };
  },
  ["catalog-facets"],
  { revalidate: 60, tags: ["products"] }
);

export const getHomeShowcaseData = unstable_cache(
  async (): Promise<{
    featured: ProductDTO[];
    newArrivals: ProductDTO[];
    categories: CategoryTreeItem[];
  }> => {
    await connectToDatabase();
    const [featuredDocs, newArrivalDocs, facets] = await Promise.all([
      Product.find({ isActive: true })
        .sort({ rating: -1, numReviews: -1 })
        .limit(4)
        .lean(),
      Product.find({ isActive: true }).sort({ createdAt: -1 }).limit(8).lean(),
      getCatalogFacets(),
    ]);

    return {
      featured: featuredDocs.map(serializeProduct),
      newArrivals: newArrivalDocs.map(serializeProduct),
      categories: facets.categories,
    };
  },
  ["home-showcase"],
  { revalidate: 60, tags: ["products"] }
);

export async function getProductById(
  id: string,
  includeInactive = false
): Promise<ProductDTO | null> {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return null;
  }
  await connectToDatabase();
  const query: Record<string, unknown> = { _id: id };
  if (!includeInactive) {
    query.isActive = true;
  }
  const doc = await Product.findOne(query).lean();
  return doc ? serializeProduct(doc) : null;
}

export async function getRelatedProducts(
  productId: string,
  category: string,
  limit = 4
): Promise<ProductDTO[]> {
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    return [];
  }
  await connectToDatabase();
  const docs = await Product.find({
    _id: { $ne: new mongoose.Types.ObjectId(productId) },
    category: category.toLowerCase(),
    isActive: true,
  })
    .sort({ rating: -1 })
    .limit(limit)
    .lean();

  return docs.map(serializeProduct);
}

export async function getSeededProductIds(limit = 20): Promise<string[]> {
  try {
    await connectToDatabase();
    const docs = await Product.find({ isActive: true })
      .select("_id")
      .limit(limit)
      .lean();
    return docs.map((d) => d._id.toString());
  } catch {
    return [];
  }
}

export interface ProductCreateOrUpdateInput {
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  subCategory: string;
  brand: string;
  images: string[];
  variants: string[];
  isActive?: boolean;
}

export async function createProduct(
  input: ProductCreateOrUpdateInput
): Promise<ProductDTO> {
  await connectToDatabase();
  const created = await Product.create({
    ...input,
    category: input.category.toLowerCase().trim(),
    subCategory: input.subCategory.toLowerCase().trim(),
  });
  return serializeProduct(created);
}

export async function updateProduct(
  id: string,
  input: Partial<ProductCreateOrUpdateInput>
): Promise<ProductDTO> {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ServiceError("Invalid product ID.", 400);
  }
  await connectToDatabase();
  const updatePayload = { ...input };
  if (updatePayload.category) {
    updatePayload.category = updatePayload.category.toLowerCase().trim();
  }
  if (updatePayload.subCategory) {
    updatePayload.subCategory = updatePayload.subCategory.toLowerCase().trim();
  }

  const updated = await Product.findByIdAndUpdate(id, updatePayload, {
    new: true,
    runValidators: true,
  }).lean();

  if (!updated) {
    throw new ServiceError("Product not found.", 404);
  }

  return serializeProduct(updated);
}

export async function deleteProduct(
  id: string
): Promise<{ softDeleted: boolean; product: ProductDTO }> {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ServiceError("Invalid product ID.", 400);
  }
  await connectToDatabase();

  const existing = await Product.findById(id);
  if (!existing) {
    throw new ServiceError("Product not found.", 404);
  }

  // If product appears in any historical order, soft delete to preserve order history
  const hasOrders = await Order.exists({ "items.product": existing._id });
  if (hasOrders) {
    existing.isActive = false;
    await existing.save();
    return { softDeleted: true, product: serializeProduct(existing) };
  }

  const snapshot = serializeProduct(existing);
  await Product.deleteOne({ _id: existing._id });
  return { softDeleted: false, product: snapshot };
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
