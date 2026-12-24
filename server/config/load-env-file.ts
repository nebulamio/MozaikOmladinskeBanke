import { existsSync } from "node:fs";
import { CONFIRMATION_VARIABLE } from "./database-target";

const ENV_FILE = ".env";

/** Lokalno se čita .env; na serveru varijable postavlja hosting. Postojeće varijable imaju prednost. */
export function loadEnvFile(): void {
  if (!existsSync(ENV_FILE)) return;
  const wasConfirmed = CONFIRMATION_VARIABLE in process.env;
  process.loadEnvFile(ENV_FILE);
  // Potvrda iz `.env` bi važila za svaku komandu, pa zaštita zajedničke baze ne bi postojala.
  if (!wasConfirmed && CONFIRMATION_VARIABLE in process.env) {
    throw new Error(`${CONFIRMATION_VARIABLE} must not be in ${ENV_FILE}`);
  }
}
