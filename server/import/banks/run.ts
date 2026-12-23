import { readFile, writeFile } from "node:fs/promises";
import { dirname, join, relative, resolve } from "node:path";
import { env } from "../../config/env";
import { closeDatabase } from "../../db/client";
import { describeError } from "../../errors/describeError";
import { importBanks, type ImportReport } from "./importBanks.service";
import { oldBanksExportSchema } from "./oldBanks.schema";

const WRITE_FLAG = "--upisi";
const REPORT_FILE = "izvjestaj-banke.txt";
const LOCAL_HOSTS = ["localhost", "127.0.0.1"];

/** Bez `--upisi` je proba: isti posao, ali u bazi ništa ne ostane. */
async function run(): Promise<void> {
  const [file, flag] = process.argv.slice(2);
  if (!file || (flag !== undefined && flag !== WRITE_FLAG)) {
    throw new Error(`Usage: npm run import:banks -- <file.json> [${WRITE_FLAG}]`);
  }
  if (!LOCAL_HOSTS.includes(new URL(env.DATABASE_URL).hostname)) throw new Error("Import runs only on the local database");
  const path = resolve(file);
  // Fajl sadrži lične podatke, pa ne smije slučajno u repo.
  if (!relative(process.cwd(), path).startsWith("..")) throw new Error("Keep the export file outside the project folder");

  const isDryRun = flag !== WRITE_FLAG;
  const source = oldBanksExportSchema.parse(JSON.parse(await readFile(path, "utf8")));
  const text = formatReport(await importBanks(source, isDryRun), isDryRun);
  await writeFile(join(dirname(path), REPORT_FILE), text);
  console.log(text);
}

function formatReport({ banks, years, importedBanks, rejected, notes }: ImportReport, isDryRun: boolean): string {
  const counts = ({ inOld, imported, alreadyImported, rejected: refused }: ImportReport["banks"]) =>
    `${inOld} u starom = ${imported} uvezeno + ${alreadyImported} već ranije + ${refused} odbijeno`;
  const section = (title: string, lines: string[]) => `\n${title} (${lines.length})\n${lines.map((line) => `- ${line}`).join("\n")}`;
  return [
    isDryRun ? "PROBA: u bazu ništa nije upisano." : "Upisano u bazu.",
    `Banke: ${counts(banks)}`,
    `Godine: ${counts(years)}`,
    section("Nije uvezeno", rejected),
    section("Uvezeno, ali provjeri", notes),
    section(
      "Uvezene banke",
      importedBanks.map(
        ({ old, bank }) => `${old.name.trim()} → ${bank.place} | ${old.prefix} | ${bank.status} | OB ID ${bank.code ?? "nema"}`,
      ),
    ),
    "",
  ].join("\n");
}

run()
  .catch((error: unknown) => {
    console.error("Import failed:", describeError(error));
    process.exitCode = 1;
  })
  .finally(closeDatabase);
