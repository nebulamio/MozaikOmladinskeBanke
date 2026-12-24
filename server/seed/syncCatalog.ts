import { assertDatabaseConfirmed } from "../config/database-target";
import { env } from "../config/env";
import { closeDatabase } from "../db/client";
import { describeError } from "../errors/describeError";
import { syncAccessCatalog } from "../modules/access/access.service";
import { seedAllowedCountries } from "../modules/security/countries.service";
import { syncNotificationTemplates } from "../notifications/syncTemplates";

/** Uz migraciju, a ne pri startu: server sa starijim kodom bi na zajedničkoj bazi svima vratio staro stanje. */
async function syncCatalog(): Promise<void> {
  assertDatabaseConfirmed(env.DATABASE_URL);
  await syncAccessCatalog();
  await syncNotificationTemplates();
  const addedCountries = await seedAllowedCountries();
  if (addedCountries > 0) console.log(`Allowed countries added: ${addedCountries}`);
  console.log("Access catalog and notification templates synced");
}

syncCatalog()
  .catch((error: unknown) => {
    console.error("Catalog sync failed:", describeError(error));
    process.exitCode = 1;
  })
  .finally(closeDatabase);
