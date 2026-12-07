import path from "node:path";
import fs from "node:fs";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

// Load .env.local first, fallback to .env
const envLocalPath = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envLocalPath)) {
  dotenv.config({ path: envLocalPath });
} else {
  dotenv.config();
}

import { connectToDatabase } from "../src/lib/mongodb";
import { User } from "../src/models/User";
import { Product } from "../src/models/Product";
import { Order } from "../src/models/Order";
import { Review } from "../src/models/Review";
import { RevenueEntry } from "../src/models/RevenueEntry";

async function seed() {
  console.log("Connecting to MongoDB...");
  await connectToDatabase();

  const productFile = path.resolve(process.cwd(), "scripts", "product.json");
  const rawProducts = JSON.parse(fs.readFileSync(productFile, "utf8"));

  // 1. Seed Users (1 Admin, 1 Demo Customer)
  const adminPasswordHash = await bcrypt.hash("Admin@123", 10);
  const userPasswordHash = await bcrypt.hash("User@123", 10);

  const admin = await User.findOneAndUpdate(
    { email: "admin@velora.store" },
    {
      $setOnInsert: {
        name: "Velora Admin",
        email: "admin@velora.store",
        password: adminPasswordHash,
        role: "ADMIN",
      },
    },
    { upsert: true, new: true }
  );

  const demoUser = await User.findOneAndUpdate(
    { email: "user@velora.store" },
    {
      $setOnInsert: {
        name: "Aarav Mehta",
        email: "user@velora.store",
        password: userPasswordHash,
        role: "USER",
      },
    },
    { upsert: true, new: true }
  );

  console.log("Users ready:", admin.email, "(ADMIN),", demoUser.email, "(USER)");

  // 2. Seed Products (replace legacy SVG products on --reset or upgrade)
  const shouldReset = process.argv.includes("--reset");
  if (shouldReset) {
    await Promise.all([
      Product.deleteMany({}),
      Order.deleteMany({}),
      Review.deleteMany({}),
      RevenueEntry.deleteMany({}),
    ]);
    console.log("Cleared existing products, orders, reviews, and revenue ledger.");
  }

  const seededProducts = [];
  for (const item of rawProducts) {
    const existing = await Product.findOne({ name: item.name });
    if (existing) {
      seededProducts.push(existing);
    } else {
      const created = await Product.create(item);
      seededProducts.push(created);
    }
  }
  console.log(`Products ready: ${seededProducts.length} items.`);

  // 3. Seed Sample Orders & RevenueEntries if none exist yet
  const existingOrderCount = await Order.countDocuments();
  if (existingOrderCount === 0 && seededProducts.length >= 3) {
    const now = new Date();
    const twoDaysAgo = new Date(now);
    twoDaysAgo.setDate(now.getDate() - 2);
    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);

    const p1 = seededProducts[0]; // Aether X1 Pro
    const p2 = seededProducts[2]; // Sonora Studio ANC
    const p3 = seededProducts[6]; // Savile Wool Overcoat

    // Order 1: Delivered yesterday (eligible for verified review & return)
    const order1 = await Order.create({
      orderNumber: "VLR-2026-1001",
      user: demoUser._id,
      items: [
        {
          product: p1._id,
          name: p1.name,
          image: p1.images[0],
          price: p1.price,
          variant: p1.variants[0] ?? "Standard",
          quantity: 1,
        },
        {
          product: p2._id,
          name: p2.name,
          image: p2.images[0],
          price: p2.price,
          variant: p2.variants[0] ?? "Standard",
          quantity: 1,
        },
      ],
      shippingAddress: {
        fullName: "Aarav Mehta",
        phone: "9876543210",
        addressLine: "42 Linking Road, Bandra West",
        city: "Mumbai",
        state: "Maharashtra",
        pincode: "400050",
      },
      subtotal: p1.price + p2.price,
      shippingFee: 0,
      total: p1.price + p2.price,
      paymentMethod: "COD",
      status: "DELIVERED",
      deliveredAt: yesterday,
      createdAt: twoDaysAgo,
      updatedAt: yesterday,
      statusHistory: [
        {
          status: "PENDING",
          changedBy: demoUser._id,
          changedByName: demoUser.name,
          role: "USER",
          note: "Order placed via Cash on Delivery",
          changedAt: twoDaysAgo,
        },
        {
          status: "CONFIRMED",
          changedBy: admin._id,
          changedByName: admin.name,
          role: "ADMIN",
          note: "Confirmed for dispatch",
          changedAt: twoDaysAgo,
        },
        {
          status: "SHIPPED",
          changedBy: admin._id,
          changedByName: admin.name,
          role: "ADMIN",
          note: "Handed to BlueDart Express",
          changedAt: yesterday,
        },
        {
          status: "DELIVERED",
          changedBy: admin._id,
          changedByName: admin.name,
          role: "ADMIN",
          note: "Delivered and COD collected",
          changedAt: yesterday,
        },
      ],
    });

    await RevenueEntry.create({
      order: order1._id,
      type: "SALE",
      amount: order1.total,
      createdAt: yesterday,
    });

    // Order 2: Pending order placed today
    await Order.create({
      orderNumber: "VLR-2026-1002",
      user: demoUser._id,
      items: [
        {
          product: p3._id,
          name: p3.name,
          image: p3.images[0],
          price: p3.price,
          variant: p3.variants[0] ?? "Standard",
          quantity: 1,
        },
      ],
      shippingAddress: {
        fullName: "Aarav Mehta",
        phone: "9876543210",
        addressLine: "42 Linking Road, Bandra West",
        city: "Mumbai",
        state: "Maharashtra",
        pincode: "400050",
      },
      subtotal: p3.price,
      shippingFee: 0,
      total: p3.price,
      paymentMethod: "COD",
      status: "PENDING",
      statusHistory: [
        {
          status: "PENDING",
          changedBy: demoUser._id,
          changedByName: demoUser.name,
          role: "USER",
          note: "Order placed via Cash on Delivery",
          changedAt: now,
        },
      ],
    });

    // Seed verified reviews for p1 and p2
    await Review.create([
      {
        product: p1._id,
        user: demoUser._id,
        rating: 5,
        comment:
          "Remarkable build quality and display clarity. Battery easily lasts a full heavy workday.",
        verifiedPurchase: true,
      },
      {
        product: p2._id,
        user: demoUser._id,
        rating: 5,
        comment:
          "Acoustic separation is studio-grade and noise cancellation makes flights effortless.",
        verifiedPurchase: true,
      },
    ]);

    await Product.findByIdAndUpdate(p1._id, { rating: 4.8, numReviews: 1 });
    await Product.findByIdAndUpdate(p2._id, { rating: 4.9, numReviews: 1 });

    console.log("Seeded 2 sample orders, 1 revenue entry, and 2 verified reviews.");
  } else {
    console.log("Orders already exist; skipping sample order seed.");
  }

  console.log("Database seed completed successfully.");
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
