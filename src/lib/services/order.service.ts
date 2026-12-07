import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Cart } from "@/models/Cart";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import { RevenueEntry } from "@/models/RevenueEntry";
import { User } from "@/models/User";
import { ServiceError, type SessionUser } from "@/lib/auth-helpers";
import { calculateShippingFee } from "@/lib/format";
import {
  STOCK_RESTORING_STATUSES,
  validateOrderTransition,
} from "@/lib/order-status";
import { serializeOrder } from "@/lib/services/serializers";
import type { OrderDTO, OrderStatus, ShippingAddressDTO } from "@/types";

function generateOrderNumber(): string {
  const year = new Date().getFullYear();
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `VLR-${year}-${rand}`;
}

export async function placeOrderFromCart(
  actor: SessionUser,
  shippingAddress: ShippingAddressDTO
): Promise<OrderDTO> {
  await connectToDatabase();

  const cart = await Cart.findOne({ user: actor.id }).lean();
  if (!cart || !cart.items || cart.items.length === 0) {
    throw new ServiceError("Your cart is empty. Add items before checking out.", 400);
  }

  const productIds = cart.items.map((item) => item.product);
  const products = await Product.find({
    _id: { $in: productIds },
  }).lean();

  const productMap = new Map(products.map((p) => [p._id.toString(), p]));

  // Validate all items before deducting any stock
  for (const cartItem of cart.items) {
    const product = productMap.get(cartItem.product.toString());
    if (!product || !product.isActive) {
      throw new ServiceError(
        "One or more items in your cart are no longer available.",
        409
      );
    }
    if (product.stock < cartItem.quantity) {
      throw new ServiceError(
        `Insufficient stock for "${product.name}". Only ${product.stock} left.`,
        409
      );
    }
  }

  // Atomically decrement stock item by item; roll back on concurrent race failure
  const decremented: { productId: mongoose.Types.ObjectId; quantity: number }[] = [];
  const orderItems: {
    product: mongoose.Types.ObjectId;
    name: string;
    image: string;
    price: number;
    variant: string;
    quantity: number;
  }[] = [];

  try {
    for (const cartItem of cart.items) {
      const product = productMap.get(cartItem.product.toString())!;
      const updated = await Product.findOneAndUpdate(
        {
          _id: product._id,
          isActive: true,
          stock: { $gte: cartItem.quantity },
        },
        { $inc: { stock: -cartItem.quantity } },
        { new: true }
      );

      if (!updated) {
        throw new ServiceError(
          `Insufficient stock for "${product.name}". Please review your cart.`,
          409
        );
      }

      decremented.push({ productId: product._id, quantity: cartItem.quantity });
      orderItems.push({
        product: product._id,
        name: product.name,
        image: product.images?.[0] || "/images/velora-logo.svg",
        price: Number(product.price),
        variant: cartItem.variant,
        quantity: cartItem.quantity,
      });
    }

    const subtotal = orderItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const shippingFee = calculateShippingFee(subtotal);
    const total = subtotal + shippingFee;

    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      user: new mongoose.Types.ObjectId(actor.id),
      items: orderItems,
      shippingAddress,
      subtotal,
      shippingFee,
      total,
      paymentMethod: "COD",
      status: "PENDING",
      statusHistory: [
        {
          status: "PENDING",
          changedBy: new mongoose.Types.ObjectId(actor.id),
          changedByName: actor.name,
          role: actor.role,
          note: "Order placed via Cash on Delivery",
          changedAt: new Date(),
        },
      ],
    });

    // Clear user's database cart after order is safely created
    await Cart.findOneAndUpdate({ user: actor.id }, { $set: { items: [] } });

    const populated = await Order.findById(order._id)
      .populate("user", "name email")
      .lean();

    return serializeOrder(populated ?? order);
  } catch (err) {
    // Compensating rollback for any stock decremented before failure
    for (const item of decremented) {
      await Product.updateOne(
        { _id: item.productId },
        { $inc: { stock: item.quantity } }
      );
    }
    throw err;
  }
}

export async function listUserOrders(
  userId: string,
  filter?: string
): Promise<OrderDTO[]> {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return [];
  }
  await connectToDatabase();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const query: Record<string, any> = { user: userId };
  if (filter === "active") {
    query.status = { $in: ["PENDING", "CONFIRMED", "SHIPPED"] };
  } else if (filter === "delivered") {
    query.status = "DELIVERED";
  } else if (filter === "cancelled") {
    query.status = { $in: ["CANCELLED", "REJECTED"] };
  } else if (filter === "returns") {
    query.status = { $in: ["RETURN_REQUESTED", "RETURNED", "RETURN_REJECTED"] };
  }

  const docs = await Order.find(query)
    .populate("user", "name email")
    .sort({ createdAt: -1 })
    .lean();

  return docs.map(serializeOrder);
}

export async function listAdminOrders(params: {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}): Promise<{
  orders: OrderDTO[];
  total: number;
  page: number;
  totalPages: number;
}> {
  await connectToDatabase();

  const page = Math.max(1, Number(params.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(params.limit) || 12));
  const skip = (page - 1) * limit;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const query: Record<string, any> = {};
  if (params.status && params.status !== "ALL") {
    query.status = params.status;
  }

  if (params.search && params.search.trim().length > 0) {
    const term = params.search.trim();
    const regex = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    const matchingUsers = await User.find({
      $or: [{ email: regex }, { name: regex }],
    })
      .select("_id")
      .lean();
    const userIds = matchingUsers.map((u) => u._id);

    query.$or = [
      { orderNumber: regex },
      { "shippingAddress.fullName": regex },
      { user: { $in: userIds } },
    ];
  }

  const [docs, total] = await Promise.all([
    Order.find(query)
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Order.countDocuments(query),
  ]);

  return {
    orders: docs.map(serializeOrder),
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getOrderById(
  orderId: string,
  actor: SessionUser
): Promise<OrderDTO | null> {
  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    return null;
  }
  await connectToDatabase();

  const doc = await Order.findById(orderId)
    .populate("user", "name email")
    .lean();

  if (!doc) {
    return null;
  }

  const ownerId =
    doc.user && typeof doc.user === "object" && "_id" in doc.user
      ? doc.user._id.toString()
      : String(doc.user);

  if (actor.role !== "ADMIN" && ownerId !== actor.id) {
    return null;
  }

  return serializeOrder(doc);
}

export async function transitionOrderStatus(params: {
  orderId: string;
  targetStatus: OrderStatus;
  actor: SessionUser;
  reason?: string;
}): Promise<OrderDTO> {
  const { orderId, targetStatus, actor, reason } = params;

  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    throw new ServiceError("Order not found.", 404);
  }
  await connectToDatabase();

  const order = await Order.findById(orderId);
  if (!order) {
    throw new ServiceError("Order not found.", 404);
  }

  // Ownership check for non-admin users
  if (actor.role !== "ADMIN" && order.user.toString() !== actor.id) {
    throw new ServiceError("Order not found.", 404);
  }

  const validation = validateOrderTransition({
    currentStatus: order.status,
    targetStatus,
    role: actor.role,
    deliveredAt: order.deliveredAt,
    reason,
  });

  if (!validation.valid) {
    throw new ServiceError(validation.error, 409);
  }

  const now = new Date();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const setFields: Record<string, any> = {
    status: targetStatus,
  };
  if (targetStatus === "DELIVERED") {
    setFields.deliveredAt = now;
  }

  // Atomic conditional update prevents concurrent transition race conditions
  const updated = await Order.findOneAndUpdate(
    { _id: order._id, status: order.status },
    {
      $set: setFields,
      $push: {
        statusHistory: {
          status: targetStatus,
          changedBy: new mongoose.Types.ObjectId(actor.id),
          changedByName: actor.name,
          role: actor.role,
          note: reason?.trim() || validation.rule.label,
          changedAt: now,
        },
      },
    },
    { new: true }
  )
    .populate("user", "name email")
    .lean();

  if (!updated) {
    throw new ServiceError(
      "Order status was modified by another request. Please refresh and try again.",
      409
    );
  }

  // Restore product stock on CANCELLED, REJECTED, or RETURNED
  if (STOCK_RESTORING_STATUSES.includes(targetStatus)) {
    for (const item of updated.items) {
      await Product.updateOne(
        { _id: item.product },
        { $inc: { stock: item.quantity } }
      );
    }
  }

  // Record RevenueEntry ledger on DELIVERED (+total SALE) or RETURNED (-total REFUND)
  if (targetStatus === "DELIVERED") {
    await RevenueEntry.updateOne(
      { order: updated._id, type: "SALE" },
      {
        $setOnInsert: {
          order: updated._id,
          type: "SALE",
          amount: Number(updated.total),
          createdAt: now,
        },
      },
      { upsert: true }
    );
  } else if (targetStatus === "RETURNED") {
    await RevenueEntry.updateOne(
      { order: updated._id, type: "REFUND" },
      {
        $setOnInsert: {
          order: updated._id,
          type: "REFUND",
          amount: -Math.abs(Number(updated.total)),
          createdAt: now,
        },
      },
      { upsert: true }
    );
  }

  return serializeOrder(updated);
}
