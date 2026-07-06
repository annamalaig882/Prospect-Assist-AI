import mongoose, { Schema } from "mongoose";

export type ProductCategory = "Savings" | "Current" | "Loan" | "FD" | "RD" | "Credit Card" | "Insurance" | "Investment";

const productSchema = new Schema(
  {
    name: { type: String, required: true },
    category: { type: String, required: true },
    summary: { type: String, required: true },
    features: [{ type: String }],
    eligibility: [{ type: String }],
    interestRate: String,
    minIncome: Number,
    riskLevel: { type: String, default: "Low" },
    popular: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export const Product = mongoose.model("Product", productSchema);
