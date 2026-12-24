import { BANK_YEAR_MAX, BANK_YEAR_MIN } from "@shared/constants/bank.const";
import { isOneBankRole, type TeamRole } from "@shared/constants/teamRole.const";
import { USER_NAME_MAX_LENGTH } from "@shared/constants/user.const";
import { db, type Transaction } from "../../db/client";
import { insertTeamMembers, type TeamRow } from "../../modules/banks/team/bankTeam.repository";
import { DryRunRollback } from "../importFile";
import {
  findBankYearKeys,
  findImportedBanks,
  findTeamRowsOfUsers,
  findUserIdsByEmail,
  insertEmptyYear,
  insertImportedUser,
  type ImportedPerson,
} from "./importPeople.repository";
import { TEAM_ROLE_BY_OLD, type OldPeopleExport, type OldPerson, type OldTeamMember } from "./oldPeople.schema";

interface Counts {
  inOld: number;
  imported: number;
  alreadyImported: number;
  rejected: number;
}

export interface PeopleImportReport {
  people: Counts;
  team: Counts;
  /** Brojevi iz izvoza: ko nije ni izvezen i koliko dodjela ima koja stara uloga. */
  notExported: Pick<OldPeopleExport, "people_counts" | "role_counts">;
  rejected: string[];
  notes: string[];
}

const emptyCounts = (inOld: number): Counts => ({ inOld, imported: 0, alreadyImported: 0, rejected: 0 });

/** Uvezen red nema osobu koja ga je napravila. */
const NO_ACTOR = null;

/**
 * Sve ide u jednoj transakciji. Dodaje se samo ono čega nema, pa ponovni uvoz ništa ne duplira i ne mijenja postojeće redove.
 * Osoba se prepoznaje po testnom emailu; račun obrisan u novom sistemu i dodjela uklonjena iz tima se ponovnim uvozom vraćaju.
 */
export async function importPeople(
  source: OldPeopleExport,
  passwordHash: string,
  isDryRun: boolean,
): Promise<PeopleImportReport> {
  const report: PeopleImportReport = {
    people: emptyCounts(source.people.length),
    team: emptyCounts(source.team.length),
    notExported: { people_counts: source.people_counts, role_counts: source.role_counts },
    rejected: [],
    notes: [],
  };
  try {
    await db.transaction(async (tx) => {
      const newIds = await importPersonRows(tx, source.people, passwordHash, report);
      await importTeamRows(tx, source, newIds, report);
      assertAllCounted(report);
      if (isDryRun) throw new DryRunRollback();
    });
  } catch (error) {
    if (!(error instanceof DryRunRollback)) throw error;
  }
  return report;
}

const personLabel = ({ id, name }: OldPerson) => `${name?.trim() || "bez imena"} (stari ID ${id})`;

/** Prva riječ je ime, ostatak prezime (plan uvoza, dio 2). */
function convertPerson({ name, email }: OldPerson): ImportedPerson | string {
  const [firstName, ...rest] = (name ?? "").trim().split(/\s+/);
  const lastName = rest.join(" ");
  if (!firstName) return "nema ime";
  if (!lastName) return "ime ima samo jednu riječ, pa nema prezime";
  if (firstName.length > USER_NAME_MAX_LENGTH || lastName.length > USER_NAME_MAX_LENGTH) return "ime ili prezime je predugo";
  return { email, firstName, lastName };
}

/** Vraća novi ID osobe za svaki stari ID koji postoji u novoj bazi. */
async function importPersonRows(
  tx: Transaction,
  people: readonly OldPerson[],
  passwordHash: string,
  report: PeopleImportReport,
): Promise<Map<number, number>> {
  const existing = await findUserIdsByEmail(
    tx,
    people.map(({ email }) => email),
  );
  const newIds = new Map<number, number>();
  for (const old of people) {
    const existingId = existing.get(old.email);
    if (existingId !== undefined) {
      newIds.set(old.id, existingId);
      report.people.alreadyImported += 1;
      continue;
    }
    const person = convertPerson(old);
    if (typeof person === "string") {
      report.people.rejected += 1;
      report.rejected.push(`${personLabel(old)}: ${person}`);
      continue;
    }
    newIds.set(old.id, await insertImportedUser(tx, person, passwordHash));
    report.people.imported += 1;
  }
  return newIds;
}

const idYearKey = (id: number, year: number) => `${id}:${year}`;
const teamKey = ({ userId, bankId, year }: Omit<TeamRow, "teamRole">) => `${userId}:${bankId}:${year}`;

/** Ista pravila kao `teamJoinError`: jedna uloga u godini, a u više banaka samo voditelj ili voditeljica. */
function yearConflict(roles: readonly TeamRole[]): string | null {
  const [role] = roles;
  if (role === undefined || roles.length === 1) return null;
  if (roles.some((other) => other !== role)) return "iste godine ima više uloga; ulogu bira system admin";
  return isOneBankRole(role) ? "s ovom ulogom je iste godine u više banaka; banku bira system admin" : null;
}

async function importTeamRows(
  tx: Transaction,
  source: OldPeopleExport,
  newUserIds: ReadonlyMap<number, number>,
  report: PeopleImportReport,
): Promise<void> {
  const people = new Map(source.people.map((person) => [person.id, person]));
  const banks = await findImportedBanks(tx);
  const bankYears = new Set((await findBankYearKeys(tx)).map(({ bankId, year }) => idYearKey(bankId, year)));
  const existing = await findTeamRowsOfUsers(tx, [...newUserIds.values()]);
  const existingRoles = new Map(existing.map((row) => [teamKey(row), row.teamRole]));

  const label = (old: OldTeamMember) => {
    const person = people.get(old.user_id);
    const who = person ? personLabel(person) : `stari ID osobe ${old.user_id}`;
    const where = banks.get(old.youth_bank_id)?.place ?? `stari ID banke ${old.youth_bank_id}`;
    return `${who}, ${where}, ${old.year}., ${old.role}`;
  };
  function reject(old: OldTeamMember, reason: string): void {
    report.team.rejected += 1;
    report.rejected.push(`${label(old)}: ${reason}`);
  }

  const rows: (TeamRow & { old: OldTeamMember })[] = [];
  for (const old of source.team) {
    const userId = newUserIds.get(old.user_id);
    const bank = banks.get(old.youth_bank_id);
    if (userId === undefined) reject(old, "osoba nije uvezena");
    else if (bank === undefined) reject(old, "banka nije uvezena");
    else if (old.year < BANK_YEAR_MIN || old.year > BANK_YEAR_MAX) reject(old, "godina je izvan dozvoljenog raspona");
    else rows.push({ userId, bankId: bank.id, year: old.year, teamRole: TEAM_ROLE_BY_OLD[old.role], old });
  }
  const newRows = rows.filter((row) => !existingRoles.has(teamKey(row)));
  // Uloge osobe u jednoj godini, postojeće i nove zajedno.
  const rolesByYear = new Map<string, TeamRole[]>();
  for (const { userId, year, teamRole } of [...existing, ...newRows]) {
    const key = idYearKey(userId, year);
    rolesByYear.set(key, [...(rolesByYear.get(key) ?? []), teamRole]);
  }

  const accepted: TeamRow[] = [];
  for (const { old, ...row } of rows) {
    const existingRole = existingRoles.get(teamKey(row));
    if (existingRole !== undefined) {
      report.team.alreadyImported += 1;
      if (existingRole !== row.teamRole) report.notes.push(`${label(old)}: već je u timu, ali s drugom ulogom (${existingRole})`);
      continue;
    }
    const conflict = yearConflict(rolesByYear.get(idYearKey(row.userId, row.year)) ?? []);
    if (conflict !== null) {
      reject(old, conflict);
      continue;
    }
    if (!bankYears.has(idYearKey(row.bankId, row.year))) {
      await insertEmptyYear(tx, row);
      bankYears.add(idYearKey(row.bankId, row.year));
      report.notes.push(`${banks.get(old.youth_bank_id)?.place}, ${row.year}.: banka nije imala tu godinu, pa je napravljena prazna`);
    }
    accepted.push(row);
    report.team.imported += 1;
  }
  await insertTeamMembers(tx, accepted, NO_ACTOR);
}

/** Nijedan stari red ne smije ostati nebrojan. */
function assertAllCounted({ people, team }: PeopleImportReport): void {
  for (const { inOld, imported, alreadyImported, rejected } of [people, team]) {
    if (inOld !== imported + alreadyImported + rejected) throw new Error("Some old rows are missing from the report");
  }
}
