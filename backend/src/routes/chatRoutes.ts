import { Router } from "express";
import { chat, getChats } from "../controllers/chatController.js";
import { requireAuth } from "../middleware/auth.js";
import { chatRules } from "../validators/index.js";
import { validate } from "../middleware/validate.js";

export const chatRoutes = Router();
chatRoutes.post("/", chatRules, validate, chat);
chatRoutes.get("/", requireAuth, getChats);
