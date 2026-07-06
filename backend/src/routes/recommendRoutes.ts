import { Router } from "express";
import { recommend } from "../controllers/recommendController.js";
import { validate } from "../middleware/validate.js";
import { recommendRules } from "../validators/index.js";

export const recommendRoutes = Router();
recommendRoutes.post("/", recommendRules, validate, recommend);
