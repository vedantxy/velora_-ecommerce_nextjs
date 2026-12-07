import mongoose, { Schema, type Document, type Model } from "mongoose";

export type RevenueEntryType = "SALE" | "REFUND";

export interface IRevenueEntry extends Document {
  order: mongoose.Types.ObjectId;
  type: RevenueEntryType;
  amount: number;
  createdAt: Date;
}

const RevenueEntrySchema = new Schema<IRevenueEntry>(
  {
    order: { type: Schema.Types.ObjectId, ref: "Order", required: true },
    type: { type: String, enum: ["SALE", "REFUND"], required: true },
    amount: { type: Number, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

RevenueEntrySchema.index({ createdAt: -1 });
RevenueEntrySchema.index({ order: 1, type: 1 }, { unique: true });

export const RevenueEntry: Model<IRevenueEntry> =
  mongoose.models.RevenueEntry ||
  mongoose.model<IRevenueEntry>("RevenueEntry", RevenueEntrySchema);
