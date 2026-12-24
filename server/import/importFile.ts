import { readFile, writeFile } from "node:fs/promises";
import { dirname, join, relative, resolve } from "node:path";
import { env, isProduction } from "../config/env";
import { closeDatabase } from "../db/client";
import { describeError } from "../errors/describeError";

const WRITE_FLAG = "--upisi";
const LOCAL_HOSTS = ["localhost", "127.0.0.1"];
const HOST_PARAMETER = "host";

/** Prekida transakciju probe: isti upis, s istim pravilima baze, ali u bazi ništa ne ostane. */
export class DryRunRollback extends Error {}

export interface ImportFile {
  json: unknown;
  /** Bez `--upisi` je proba. */
  isDryRun: boolean;
  /** Izvještaj ide uz fajl izvoza, izvan projekta. */
  writeReport: (fileName: string, text: string) => Promise<void>;
}

/** Čita `<file.json> [--upisi]` iz komandne linije. Uvoz radi samo na lokalnoj bazi i s fajlom izvan projekta. */
export async function readImportFile(command: string): Promise<ImportFile> {
  const [file, flag] = process.argv.slice(2);
  if (!file || (flag !== undefined && flag !== WRITE_FLAG)) {
    throw new Error(`Usage: npm run ${command} -- <file.json> [${WRITE_FLAG}]`);
  }
  assertLocalDatabase();
  const path = resolve(file);
  // Fajl sadrži lične podatke, pa ne smije slučajno u repo.
  if (!relative(process.cwd(), path).startsWith("..")) throw new Error("Keep the export file outside the project folder");
  return {
    json: parseJson(await readFile(path, "utf8")),
    isDryRun: flag !== WRITE_FLAG,
    writeReport: (fileName, text) => writeFile(join(dirname(path), fileName), text),
  };
}

/** Parametar `host` u adresi nadjačava host iz nje, pa se takva adresa odbija. */
function assertLocalDatabase(): void {
  const url = new URL(env.DATABASE_URL);
  const isLocal = LOCAL_HOSTS.includes(url.hostname) && !url.searchParams.has(HOST_PARAMETER);
  if (isProduction || !isLocal) throw new Error("Import runs only on the local database");
}

/** Poruka parsera sadrži isječak fajla, a u njemu su lični podaci. */
export function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    throw new Error("Export file is not valid JSON");
  }
}

export const reportHeading = (isDryRun: boolean) => (isDryRun ? "PROBA: u bazu ništa nije upisano." : "Upisano u bazu.");

export const reportSection = (title: string, lines: readonly string[]) =>
  `\n${title} (${lines.length})\n${lines.map((line) => `- ${line}`).join("\n")}`;

export function runImport(run: () => Promise<void>): void {
  run()
    .catch((error: unknown) => {
      console.error("Import failed:", describeError(error));
      process.exitCode = 1;
    })
    .finally(closeDatabase);
}
