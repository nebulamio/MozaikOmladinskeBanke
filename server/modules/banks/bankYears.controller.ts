import type { Request, Response } from "express";
import type { BankYear, SavedBankYear } from "@shared/api/bankContract";
import {
  bankYearBudgetUpdateSchema,
  bankYearCreateSchema,
  bankYearDetailsUpdateSchema,
  bankYearParamsSchema,
} from "@shared/validation/bankYear.schema";
import { idParamsSchema } from "@shared/validation/list.schema";
import { HTTP_STATUS } from "../../errors/httpStatus.const";
import { parseInput } from "../../http/parseInput";
import type { AuthenticatedSession } from "../auth/session.service";
import type { BankYearKey } from "./bankYears.repository";
import { addBankYear, getBankYear, updateBankYearBudget, updateBankYearDetails } from "./bankYears.service";

function yearKey(req: Request): BankYearKey {
  const { id, year } = parseInput(bankYearParamsSchema, req.params);
  return { bankId: id, year };
}

export async function handleYear(req: Request, res: Response): Promise<void> {
  const body: BankYear = await getBankYear(yearKey(req));
  res.json(body);
}

export async function handleAddYear(req: Request, res: Response, { user }: AuthenticatedSession): Promise<void> {
  const { id } = parseInput(idParamsSchema, req.params);
  await addBankYear(user.id, id, parseInput(bankYearCreateSchema, req.body));
  res.status(HTTP_STATUS.NO_CONTENT).end();
}

export async function handleUpdateDetails(req: Request, res: Response, { user }: AuthenticatedSession): Promise<void> {
  const input = parseInput(bankYearDetailsUpdateSchema, req.body);
  const body: SavedBankYear = await updateBankYearDetails(user.id, yearKey(req), input);
  res.json(body);
}

export async function handleUpdateBudget(req: Request, res: Response, { user }: AuthenticatedSession): Promise<void> {
  const input = parseInput(bankYearBudgetUpdateSchema, req.body);
  const body: SavedBankYear = await updateBankYearBudget(user.id, yearKey(req), input);
  res.json(body);
}
