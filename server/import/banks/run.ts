import { readImportFile, reportHeading, reportSection, runImport } from "../importFile";
import { importBanks, type ImportReport } from "./importBanks.service";
import { oldBanksExportSchema } from "./oldBanks.schema";

const REPORT_FILE = "izvjestaj-banke.txt";

async function run(): Promise<void> {
  const { json, isDryRun, writeReport } = await readImportFile("import:banks");
  const text = formatReport(await importBanks(oldBanksExportSchema.parse(json), isDryRun), isDryRun);
  await writeReport(REPORT_FILE, text);
  console.log(text);
}

function formatReport({ banks, years, importedBanks, rejected, notes }: ImportReport, isDryRun: boolean): string {
  const counts = ({ inOld, imported, alreadyImported, rejected: refused }: ImportReport["banks"]) =>
    `${inOld} u starom = ${imported} uvezeno + ${alreadyImported} već ranije + ${refused} odbijeno`;
  return [
    reportHeading(isDryRun),
    `Banke: ${counts(banks)}`,
    `Godine: ${counts(years)}`,
    reportSection("Nije uvezeno", rejected),
    reportSection("Uvezeno, ali provjeri", notes),
    reportSection(
      "Uvezene banke",
      importedBanks.map(
        ({ old, bank }) => `${old.name.trim()} → ${bank.place} | ${old.prefix} | ${bank.status} | OB ID ${bank.code ?? "nema"}`,
      ),
    ),
    "",
  ].join("\n");
}

runImport(run);
