import type { Request, Response } from "express";
import type {
  BankOption,
  BankPerson,
  BankTeamMember,
  BulkTeamAddResult,
  BulkTeamRemoveResult,
} from "@shared/api/bankContract";
import type { ListResponse } from "@shared/api/listContract";
import {
  bankPeopleListQuerySchema,
  bankTeamMemberParamsSchema,
  bankTeamMemberSchema,
  bulkTeamSchema,
  teamCandidatesQuerySchema,
  yearQuerySchema,
} from "@shared/validation/bankTeam.schema";
import { bankYearParamsSchema } from "@shared/validation/bankYear.schema";
import { idParamsSchema } from "@shared/validation/list.schema";
import { HTTP_STATUS } from "../../../errors/httpStatus.const";
import { parseInput } from "../../../http/parseInput";
import type { AuthenticatedSession } from "../../auth/session.service";
import { getBankPerson, listBankOptions, listBankPeople, listTeamCandidates } from "./bankPeople.service";
import { addTeamMember, getTeam, removeTeamMember } from "./bankTeam.service";
import { addPeopleToBanks, removePeopleFromBanks } from "./bulkTeam.service";

export async function handleTeam(req: Request, res: Response): Promise<void> {
  const { id, year } = parseInput(bankYearParamsSchema, req.params);
  const body: BankTeamMember[] = await getTeam({ bankId: id, year });
  res.json(body);
}

export async function handleAddMember(req: Request, res: Response, { user }: AuthenticatedSession): Promise<void> {
  const { id, year } = parseInput(bankYearParamsSchema, req.params);
  await addTeamMember(user.id, { bankId: id, year }, parseInput(bankTeamMemberSchema, req.body));
  res.status(HTTP_STATUS.NO_CONTENT).end();
}

export async function handleRemoveMember(req: Request, res: Response, { user }: AuthenticatedSession): Promise<void> {
  const { id, year, userId } = parseInput(bankTeamMemberParamsSchema, req.params);
  await removeTeamMember(user.id, { bankId: id, year }, userId);
  res.status(HTTP_STATUS.NO_CONTENT).end();
}

export async function handlePeople(req: Request, res: Response): Promise<void> {
  const body: ListResponse<BankPerson> = await listBankPeople(parseInput(bankPeopleListQuerySchema, req.query));
  res.json(body);
}

export async function handleCandidates(req: Request, res: Response): Promise<void> {
  const body: ListResponse<BankPerson> = await listTeamCandidates(parseInput(teamCandidatesQuerySchema, req.query));
  res.json(body);
}

export async function handlePerson(req: Request, res: Response): Promise<void> {
  const { id } = parseInput(idParamsSchema, req.params);
  const body: BankPerson = await getBankPerson(id, parseInput(yearQuerySchema, req.query).year);
  res.json(body);
}

export async function handleBankOptions(req: Request, res: Response): Promise<void> {
  const body: BankOption[] = await listBankOptions(parseInput(yearQuerySchema, req.query).year);
  res.json(body);
}

export async function handleBulkAdd(req: Request, res: Response, { user }: AuthenticatedSession): Promise<void> {
  const body: BulkTeamAddResult = await addPeopleToBanks(user.id, parseInput(bulkTeamSchema, req.body));
  res.json(body);
}

export async function handleBulkRemove(req: Request, res: Response, { user }: AuthenticatedSession): Promise<void> {
  const body: BulkTeamRemoveResult = await removePeopleFromBanks(user.id, parseInput(bulkTeamSchema, req.body));
  res.json(body);
}
