import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { Admin } from "../models/Admin.js";
import { env } from "../config/env.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  let admin = await Admin.findOne({ email: email.toLowerCase() });

  if (!admin && email.toLowerCase() === env.adminEmail.toLowerCase()) {
    admin = await Admin.create({
      name: "IDBI Admin",
      email: env.adminEmail,
      passwordHash: await bcrypt.hash(env.adminPassword, 12)
    });
  }

  if (!admin || !(await admin.comparePassword(password))) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const token = jwt.sign({ id: admin.id, email: admin.email }, env.jwtSecret, { expiresIn: env.jwtExpiresIn } as jwt.SignOptions);
  return res.json({ token, admin: { id: admin.id, name: admin.name, email: admin.email } });
});

