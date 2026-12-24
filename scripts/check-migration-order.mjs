// Drizzle primjenjuje samo migracije novije od zadnje primijenjene. Migracija s grane koja je kasnije spojena,
// a starijeg je datuma, zato se na bazi koja je već otišla dalje tiho preskoči. Ovdje se to hvata prije spajanja:
// migracije moraju ići rastućim redom, a svaka koje nema na glavnoj grani mora biti novija od svih na njoj.
import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";

const JOURNAL = "migrations/meta/_journal.json";
const BASE_REF = "origin/main";

const { entries } = JSON.parse(await readFile(new URL(`../${JOURNAL}`, import.meta.url), "utf-8"));

function readBaseEntries() {
  try {
    const journal = execFileSync("git", ["show", `${BASE_REF}:${JOURNAL}`], { encoding: "utf-8", stdio: ["ignore", "pipe", "ignore"] });
    return JSON.parse(journal).entries;
  } catch {
    // Glavna grana nije preuzeta ili još nema migracija; ostaje provjera redoslijeda.
    return [];
  }
}

const baseEntries = readBaseEntries();
const baseTags = new Set(baseEntries.map((entry) => entry.tag));
const newestOnBase = Math.max(0, ...baseEntries.map((entry) => entry.when));

const outOfOrder = entries.filter(
  (entry, index) => index > 0 && (entry.when <= entries[index - 1].when || entry.tag <= entries[index - 1].tag),
);
const olderThanBase = entries.filter((entry) => !baseTags.has(entry.tag) && entry.when <= newestOnBase);

if (outOfOrder.length > 0 || olderThanBase.length > 0) {
  const tags = (list) => list.map((entry) => entry.tag).join(", ");
  if (outOfOrder.length > 0) console.error(`Migracije nisu rastućim redom: ${tags(outOfOrder)}`);
  if (olderThanBase.length > 0) console.error(`Migracije starije od zadnje na ${BASE_REF}: ${tags(olderThanBase)}. Napravi ih ponovo (db:generate).`);
  process.exit(1);
}
console.log(`Migracije su rastućim redom (${entries.length}); na ${BASE_REF} ih je ${baseEntries.length}.`);
