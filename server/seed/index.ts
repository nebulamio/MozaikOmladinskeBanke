import { assertDatabaseConfirmed } from "../config/database-target";
import { env } from "../config/env";
import { closeDatabase } from "../db/client";
import { describeError } from "../errors/describeError";
import { syncAccessCatalog } from "../modules/access/access.service";
import { seedAllowedCountries } from "../modules/security/countries.service";
import { seedBlockedEmailDomains } from "./seedBlockedEmailDomains";
import { seedSystemAdmin } from "./seedSystemAdmin";

/** Početni podaci; ponovno pokretanje ništa ne duplira. */
async function seed(): Promise<void> {
  assertDatabaseConfirmed(env.DATABASE_URL);
  await syncAccessCatalog();
  console.log(`Blocked email domains added: ${await seedBlockedEmailDomains()}`);
  console.log(`Allowed countries added: ${await seedAllowedCountries()}`);
  console.log((await seedSystemAdmin()) ? "System admin created" : "System admin already exists");
}

seed()
  .catch((error: unknown) => {
    console.error("Seed failed:", describeError(error));
    process.exitCode = 1;
  })
  .finally(closeDatabase);
