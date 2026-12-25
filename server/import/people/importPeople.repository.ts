import { and, inArray, isNotNull } from "drizzle-orm";
import { isNotDeleted } from "@shared/schema/audit";
import { bankTeam, bankYears, banks, users } from "@shared/schema/index";
import type { BankYearDetails } from "@shared/validation/bankYear.schema";
import type { Transaction } from "../../db/client";
import { insertUser } from "../../modules/auth/user.repository";
import { insertBankYear, type BankYearKey } from "../../modules/banks/bankYears.repository";
import type { TeamRow } from "../../modules/banks/team/bankTeam.repository";

/** Uvezen red nema osobu koja ga je napravila. */
const NO_ACTOR = null;

const EMPTY_YEAR: BankYearDetails = {
  fundingPackage: null,
  description: null,
  oogProtocol: null,
  oogProtocolDate: null,
  fmProtocol: null,
  fmProtocolDate: null,
  mayorName: null,
  mayorPhone: null,
  mayorEmail: null,
  representativeName: null,
  logoBank: null,
  logoMunicipality: null,
  orangePlannedCount: null,
  orangeMinAmount: null,
  orangeMaxAmount: null,
  bluePlannedCount: null,
  blueMinAmount: null,
  blueMaxAmount: null,
};

/** ID računa za svaki od navedenih emailova koji već postoji. */
export async function findUserIdsByEmail(tx: Transaction, emails: readonly string[]): Promise<Map<string, number>> {
  const rows = await tx
    .select({ id: users.id, email: users.email })
    .from(users)
    .where(and(inArray(users.email, [...emails]), isNotDeleted(users.deletedAt)));
  return new Map(rows.map(({ id, email }) => [email, id]));
}

export interface ImportedPerson {
  email: string;
  firstName: string;
  lastName: string;
}

/** Kao račun koji napravi system admin: aktivan i potvrđen, bez ličnih podataka i bez prihvaćenih uslova. */
export async function insertImportedUser(tx: Transaction, person: ImportedPerson, passwordHash: string): Promise<number> {
  const { id } = await insertUser(tx, { ...person, passwordHash, emailVerifiedAt: new Date() });
  return id;
}

export interface ImportedBank {
  id: number;
  place: string;
}

/** Banke uvezene iz starog sistema, po starom ID-u. */
export async function findImportedBanks(tx: Transaction): Promise<Map<number, ImportedBank>> {
  const rows = await tx
    .select({ id: banks.id, legacyId: banks.legacyId, place: banks.place })
    .from(banks)
    .where(isNotNull(banks.legacyId));
  return new Map(rows.flatMap(({ legacyId, ...bank }) => (legacyId === null ? [] : [[legacyId, bank]])));
}

export async function findBankYearKeys(tx: Transaction): Promise<BankYearKey[]> {
  return tx.select({ bankId: bankYears.bankId, year: bankYears.year }).from(bankYears);
}

export async function insertEmptyYear(tx: Transaction, key: BankYearKey): Promise<void> {
  await insertBankYear(tx, key, EMPTY_YEAR, NO_ACTOR);
}

export async function findTeamRowsOfUsers(tx: Transaction, userIds: readonly number[]): Promise<TeamRow[]> {
  if (userIds.length === 0) return [];
  return tx
    .select({ userId: bankTeam.userId, bankId: bankTeam.bankId, year: bankTeam.year, teamRole: bankTeam.teamRole })
    .from(bankTeam)
    .where(inArray(bankTeam.userId, [...userIds]));
}
