import { closeDatabase } from "../db/client";
import { describeError } from "../errors/describeError";
import { syncAccessCatalog } from "../modules/access/access.service";
import { seedBlockedEmailDomains } from "./seedBlockedEmailDomains";
import { seedSystemAdmin } from "./seedSystemAdmin";

/** Početni podaci; ponovno pokretanje ništa ne duplira. */
async function seed(): Promise<void> {
  await syncAccessCatalog();
  console.log(`Blocked email domains added: ${await seedBlockedEmailDomains()}`);
  console.log((await seedSystemAdmin()) ? "System admin created" : "System admin already exists");
}

seed()
  .catch((error: unknown) => {
    console.error("Seed failed:", describeError(error));
    process.exitCode = 1;
  })
  .finally(closeDatabase);
