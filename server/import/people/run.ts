import { randomBytes } from "node:crypto";
import { z } from "zod";
import { accountCredentialsSchema } from "@shared/validation/auth.schema";
import { parseEnv } from "../../config/parse-env";
import { hashPassword } from "../../security/password";
import { readImportFile, reportHeading, reportSection, runImport } from "../importFile";
import { importPeople, type PeopleImportReport } from "./importPeople.service";
import { oldPeopleExportSchema } from "./oldPeople.schema";

const REPORT_FILE = "izvjestaj-ljudi.txt";
const DRY_RUN_PASSWORD_BYTES = 32;

/** Jedna zajednička lozinka za sve uvezene testne račune. */
const passwordEnvSchema = z.object({ IMPORT_TEST_PASSWORD: accountCredentialsSchema.shape.password });

/** Proba ništa ne ostavlja u bazi, pa joj lozinka iz `.env` ne treba. */
function readPassword(isDryRun: boolean): string {
  if (isDryRun) return randomBytes(DRY_RUN_PASSWORD_BYTES).toString("base64url");
  return parseEnv(passwordEnvSchema).IMPORT_TEST_PASSWORD;
}

async function run(): Promise<void> {
  const { json, isDryRun, writeReport } = await readImportFile("import:people");
  const passwordHash = await hashPassword(readPassword(isDryRun));
  const report = await importPeople(oldPeopleExportSchema.parse(json), passwordHash, isDryRun);
  await writeReport(REPORT_FILE, formatReport(report, isDryRun));
  // Izvještaj sadrži imena, pa u konzolu idu samo brojevi.
  console.log(formatSummary(report, isDryRun));
}

const counts = ({ inOld, imported, alreadyImported, rejected }: PeopleImportReport["people"]) =>
  `${inOld} u izvozu = ${imported} uvezeno + ${alreadyImported} već ranije + ${rejected} odbijeno`;

const countList = (values: Record<string, number>) =>
  Object.entries(values)
    .map(([name, total]) => `${name} ${total}`)
    .join(", ");

function formatSummary({ people, team, notExported, rejected, notes }: PeopleImportReport, isDryRun: boolean): string {
  return [
    reportHeading(isDryRun),
    `Osobe: ${counts(people)}`,
    `Dodjele u timove: ${counts(team)}`,
    `Osobe iz timova u staroj bazi: ${countList(notExported.people_counts)}`,
    `Dodjele u staroj bazi po ulozi: ${countList(notExported.role_counts)}`,
    `Nije uvezeno: ${rejected.length}; za provjeru: ${notes.length}. Spisak je u fajlu ${REPORT_FILE}, uz fajl izvoza.`,
  ].join("\n");
}

function formatReport(report: PeopleImportReport, isDryRun: boolean): string {
  return [
    formatSummary(report, isDryRun),
    reportSection("Nije uvezeno", report.rejected),
    reportSection("Uvezeno, ali provjeri", report.notes),
    "",
  ].join("\n");
}

runImport(run);
