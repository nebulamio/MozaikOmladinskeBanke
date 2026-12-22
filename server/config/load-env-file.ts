import { existsSync } from "node:fs";

const ENV_FILE = ".env";

/** Lokalno se čita .env; na serveru varijable postavlja hosting. Postojeće varijable imaju prednost. */
export function loadEnvFile(): void {
  if (existsSync(ENV_FILE)) process.loadEnvFile(ENV_FILE);
}
