import mongoose, { Schema } from "mongoose";

const feedbackSchema = new Schema(
  {
    sessionId: String,
    rating: { type: Number, min: 1, max: 5 },
    comment: String
  },
  { timestamps: true }
);

export const Feedback = mongoose.model("Feedback", feedbackSchema);
