import mongoose, { Schema } from "mongoose";

const messageSchema = new Schema(
  {
    role: { type: String, enum: ["user", "assistant"], required: true },
    content: { type: String, required: true },
    language: { type: String, default: "en" }
  },
  { timestamps: true }
);

const chatHistorySchema = new Schema(
  {
    sessionId: { type: String, required: true, index: true },
    customerName: String,
    phone: String,
    productIntent: String,
    language: { type: String, default: "en" },
    messages: [messageSchema],
    leadGenerated: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export const ChatHistory = mongoose.model("ChatHistory", chatHistorySchema);
