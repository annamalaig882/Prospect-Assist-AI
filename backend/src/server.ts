import { app } from "./app.js";
import { connectDb } from "./config/db.js";
import { env } from "./config/env.js";
import { seedDefaults } from "./utils/seed.js";

async function start() {
  await connectDb();
  await seedDefaults();
  app.listen(env.port, () => console.log(`Prospect Assist AI backend running on ${env.port}`));
}

start().catch((error) => {
  console.warn(error);
  process.exit(1);
});
