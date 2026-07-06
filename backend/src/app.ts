import cors from "cors";
import express from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import morgan from "morgan";
import { env } from "./config/env.js";
import { authRoutes } from "./routes/authRoutes.js";
import { chatRoutes } from "./routes/chatRoutes.js";
import { dashboardRoutes } from "./routes/dashboardRoutes.js";
import { leadRoutes } from "./routes/leadRoutes.js";
import { loanRoutes } from "./routes/loanRoutes.js";
import { productRoutes } from "./routes/productRoutes.js";
import { recommendRoutes } from "./routes/recommendRoutes.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { sanitize } from "./middleware/sanitize.js";

export const app = express();

app.use(helmet());
app.use(cors({ origin: env.frontendUrl === "*" ? true : env.frontendUrl, credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use(morgan(env.nodeEnv === "production" ? "combined" : "dev"));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 250, standardHeaders: true, legacyHeaders: false }));
app.use(sanitize);

app.get("/health", (_req, res) => res.json({ status: "ok", service: "prospect-assist-ai" }));
app.use("/api/auth", authRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/lead", leadRoutes);
app.use("/api/leads", leadRoutes);
app.use("/api/loan", loanRoutes);
app.use("/api/recommend", recommendRoutes);
app.use("/api/products", productRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/chats", chatRoutes);

app.use(errorHandler);
