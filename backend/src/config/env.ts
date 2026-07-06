import dotenv from "dotenv";

dotenv.config();

const required = ["JWT_SECRET", "MONGO_URI"] as const;

for (const key of required) {
  if (!process.env[key]) {
    throw new Error(`Missing environment variable: ${key}`);
  }
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: Number(process.env.PORT ?? 5000),
  mongoUri: process.env.MONGO_URI!,
  jwtSecret: process.env.JWT_SECRET!,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "8h",
  adminEmail: process.env.ADMIN_EMAIL ?? "admin@idbi.local",
  adminPassword: process.env.ADMIN_PASSWORD ?? "Admin@12345",
  geminiApiKey: process.env.GEMINI_API_KEY ?? "",
  frontendUrl: process.env.FRONTEND_URL ?? "http://localhost:5173"
};
