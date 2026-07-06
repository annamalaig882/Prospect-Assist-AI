import mongoose, { Schema } from "mongoose";

const leadSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    city: { type: String, required: true, trim: true },
    occupation: { type: String, required: true, trim: true },
    monthlyIncome: { type: Number, required: true },
    interestedProduct: { type: String, required: true },
    preferredContactTime: { type: String, required: true },
    source: { type: String, default: "web" },
    score: { type: Number, default: 0 },
    status: { type: String, enum: ["New", "Qualified", "Contacted", "Converted"], default: "New" },
    notes: String
  },
  { timestamps: true }
);

export const Lead = mongoose.model("Lead", leadSchema);
