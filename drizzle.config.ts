import { defineConfig } from "drizzle-kit";
import { databaseEnvSchema } from "./server/config/database-env";
import { loadEnvFile } from "./server/config/load-env-file";
import { parseEnv } from "./server/config/parse-env";

loadEnvFile();
const { DATABASE_URL } = parseEnv(databaseEnvSchema);

export default defineConfig({
  out: "./migrations",
  schema: "./shared/schema/index.ts",
  dialect: "postgresql",
  migrations: { prefix: "timestamp" },
  dbCredentials: { url: DATABASE_URL },
  strict: true,
  verbose: true,
});
