import { defineConfig } from "drizzle-kit";
import { databaseEnvSchema } from "./server/config/database-env";
import { assertDatabaseConfirmed } from "./server/config/database-target";
import { loadEnvFile } from "./server/config/load-env-file";
import { parseEnv } from "./server/config/parse-env";

/** Rade samo s fajlovima; svaka druga komanda može mijenjati bazu. */
const OFFLINE_COMMANDS = ["generate", "check"];

loadEnvFile();
const { DATABASE_URL } = parseEnv(databaseEnvSchema);
// Gleda se samo naziv komande, da ista riječ u nekoj opciji ne preskoči provjeru.
if (!OFFLINE_COMMANDS.includes(process.argv[2] ?? "")) assertDatabaseConfirmed(DATABASE_URL);

export default defineConfig({
  out: "./migrations",
  schema: "./shared/schema/index.ts",
  dialect: "postgresql",
  migrations: { prefix: "timestamp" },
  dbCredentials: { url: DATABASE_URL },
  strict: true,
  verbose: true,
});
