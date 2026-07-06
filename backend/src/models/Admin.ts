import bcrypt from "bcrypt";
import mongoose, { Schema } from "mongoose";

export interface AdminDocument extends mongoose.Document {
  name: string;
  email: string;
  passwordHash: string;
  comparePassword(password: string): Promise<boolean>;
}

const adminSchema = new Schema<AdminDocument>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true }
  },
  { timestamps: true }
);

adminSchema.methods.comparePassword = function comparePassword(password: string) {
  return bcrypt.compare(password, this.passwordHash);
};

export const Admin = mongoose.model<AdminDocument>("Admin", adminSchema);
