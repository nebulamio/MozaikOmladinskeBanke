import type { BankOption, BankPerson } from "@shared/api/bankContract";
import type { ListResponse } from "@shared/api/listContract";
import type { BankPeopleListQuery, TeamCandidatesQuery } from "@shared/validation/bankTeam.schema";
import { db } from "../../../db/client";
import { userNotFound } from "../../users/usersErrors";
import {
  findBankOptions,
  findBankPeoplePage,
  findBankPerson,
  findTeamCandidatesPage,
  type PeoplePage,
} from "./bankPeople.repository";
import { findAssignmentsOfUsers } from "./bankTeam.repository";

/** Osobe koje su te godine u nekoj banci, sa svim svojim bankama. */
export async function listBankPeople(query: BankPeopleListQuery): Promise<ListResponse<BankPerson>> {
  return withAssignments(query, await findBankPeoplePage(db, query));
}

/** Osobe za dodavanje u tim; banke koje već imaju govore da li se mogu dodati. */
export async function listTeamCandidates(query: TeamCandidatesQuery): Promise<ListResponse<BankPerson>> {
  return withAssignments(query, await findTeamCandidatesPage(db, query));
}

async function withAssignments(
  { year, page, pageSize }: TeamCandidatesQuery,
  { people, total }: PeoplePage,
): Promise<ListResponse<BankPerson>> {
  const byUser = await findAssignmentsOfUsers(db, people.map(({ id }) => id), year);
  const items = people.map((person) => ({ ...person, assignments: byUser.get(person.id) ?? [] }));
  return { items, total, page, pageSize };
}

export async function getBankPerson(userId: number, year: number): Promise<BankPerson> {
  const [person, byUser] = await Promise.all([findBankPerson(db, userId, year), findAssignmentsOfUsers(db, [userId], year)]);
  if (!person) throw userNotFound();
  return { ...person, assignments: byUser.get(userId) ?? [] };
}

/** Banke koje imaju tu godinu. */
export const listBankOptions = (year: number): Promise<BankOption[]> => findBankOptions(db, year);
