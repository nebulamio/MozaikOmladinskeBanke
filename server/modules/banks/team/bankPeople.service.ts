import type { BankOption, BankPerson } from "@shared/api/bankContract";
import type { ListResponse } from "@shared/api/listContract";
import type { BankPeopleListQuery } from "@shared/validation/bankTeam.schema";
import { db } from "../../../db/client";
import { userNotFound } from "../../users/usersErrors";
import { findBankOptions, findBankPeoplePage, findBankPerson } from "./bankPeople.repository";
import { findAssignmentsOfUsers } from "./bankTeam.repository";

export async function listBankPeople(query: BankPeopleListQuery): Promise<ListResponse<BankPerson>> {
  const { people, total } = await findBankPeoplePage(db, query);
  const byUser = await findAssignmentsOfUsers(db, people.map(({ id }) => id), query.year);
  return {
    items: people.map((person) => ({ ...person, assignments: byUser.get(person.id) ?? [] })),
    total,
    page: query.page,
    pageSize: query.pageSize,
  };
}

export async function getBankPerson(userId: number, year: number): Promise<BankPerson> {
  const [person, byUser] = await Promise.all([findBankPerson(db, userId, year), findAssignmentsOfUsers(db, [userId], year)]);
  if (!person) throw userNotFound();
  return { ...person, assignments: byUser.get(userId) ?? [] };
}

/** Banke koje imaju tu godinu. */
export const listBankOptions = (year: number): Promise<BankOption[]> => findBankOptions(db, year);
