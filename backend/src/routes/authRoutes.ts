import { Router } from "express";
import { login } from "../controllers/authController.js";
import { loginRules } from "../validators/index.js";
import { validate } from "../middleware/validate.js";

export const authRoutes = Router();
authRoutes.post("/login", loginRules, validate, login);
