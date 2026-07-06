import mongoose, { Schema } from "mongoose";

const userSchema = new Schema(
  {
    name: String,
    phone: String,
    email: { type: String, lowercase: true, trim: true },
    city: String,
    preferredLanguage: { type: String, enum: ["en", "hi", "ta"], default: "en" }
  },
  { timestamps: true }
);

export const User = mongoose.model("User", userSchema);
