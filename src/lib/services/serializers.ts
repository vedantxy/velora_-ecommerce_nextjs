import type {
  OrderDTO,
  OrderItemDTO,
  OrderStatusHistoryDTO,
  ProductDTO,
  ReviewDTO,
} from "@/types";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function serializeProduct(doc: any): ProductDTO {
  return {
    _id: doc._id.toString(),
    name: doc.name,
    description: doc.description,
    price: Number(doc.price),
    stock: Number(doc.stock),
    category: doc.category,
    subCategory: doc.subCategory,
    brand: doc.brand,
    images: Array.isArray(doc.images) ? doc.images : [],
    variants:
      Array.isArray(doc.variants) && doc.variants.length > 0
        ? doc.variants
        : ["Standard"],
    rating: Number(doc.rating ?? 0),
    numReviews: Number(doc.numReviews ?? 0),
    isActive: Boolean(doc.isActive ?? true),
    createdAt: doc.createdAt
      ? new Date(doc.createdAt).toISOString()
      : new Date().toISOString(),
    updatedAt: doc.updatedAt
      ? new Date(doc.updatedAt).toISOString()
      : new Date().toISOString(),
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function serializeOrder(doc: any): OrderDTO {
  const populatedUser =
    doc.user && typeof doc.user === "object" && "email" in doc.user
      ? {
          _id: doc.user._id.toString(),
          name: doc.user.name || "Customer",
          email: doc.user.email || "",
        }
      : {
          _id: doc.user ? doc.user.toString() : "",
          name: doc.shippingAddress?.fullName || "Customer",
          email: "",
        };

  const items: OrderItemDTO[] = (doc.items || []).map(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (item: any) => ({
      product: item.product ? item.product.toString() : "",
      name: item.name,
      image: item.image,
      price: Number(item.price),
      variant: item.variant,
      quantity: Number(item.quantity),
    })
  );

  const statusHistory: OrderStatusHistoryDTO[] = (doc.statusHistory || []).map(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (entry: any) => ({
      status: entry.status,
      changedBy: entry.changedBy ? entry.changedBy.toString() : "",
      changedByName: entry.changedByName || "",
      role: entry.role,
      note: entry.note || "",
      changedAt: entry.changedAt
        ? new Date(entry.changedAt).toISOString()
        : new Date().toISOString(),
    })
  );

  return {
    _id: doc._id.toString(),
    orderNumber: doc.orderNumber,
    user: populatedUser,
    items,
    shippingAddress: {
      fullName: doc.shippingAddress.fullName,
      phone: doc.shippingAddress.phone,
      addressLine: doc.shippingAddress.addressLine,
      city: doc.shippingAddress.city,
      state: doc.shippingAddress.state,
      pincode: doc.shippingAddress.pincode,
    },
    subtotal: Number(doc.subtotal),
    shippingFee: Number(doc.shippingFee),
    total: Number(doc.total),
    paymentMethod: doc.paymentMethod || "COD",
    status: doc.status,
    statusHistory,
    deliveredAt: doc.deliveredAt ? new Date(doc.deliveredAt).toISOString() : null,
    createdAt: doc.createdAt
      ? new Date(doc.createdAt).toISOString()
      : new Date().toISOString(),
    updatedAt: doc.updatedAt
      ? new Date(doc.updatedAt).toISOString()
      : new Date().toISOString(),
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function serializeReview(doc: any): ReviewDTO {
  const populatedUser =
    doc.user && typeof doc.user === "object" && "name" in doc.user
      ? {
          _id: doc.user._id.toString(),
          name: doc.user.name || "Verified Buyer",
          image: doc.user.image || "",
        }
      : {
          _id: doc.user ? doc.user.toString() : "",
          name: "Verified Buyer",
          image: "",
        };

  return {
    _id: doc._id.toString(),
    product: doc.product ? doc.product.toString() : "",
    user: populatedUser,
    rating: Number(doc.rating),
    comment: doc.comment,
    verifiedPurchase: Boolean(doc.verifiedPurchase ?? true),
    createdAt: doc.createdAt
      ? new Date(doc.createdAt).toISOString()
      : new Date().toISOString(),
    updatedAt: doc.updatedAt
      ? new Date(doc.updatedAt).toISOString()
      : new Date().toISOString(),
  };
}
