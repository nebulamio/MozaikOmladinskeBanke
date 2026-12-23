import type { Request, Response } from "express";
import type { BankDetails, BankListItem, CreatedBank } from "@shared/api/bankContract";
import type { ListResponse } from "@shared/api/listContract";
import { bankListQuerySchema, bankSchema, bankUpdateSchema } from "@shared/validation/bank.schema";
import { idParamsSchema } from "@shared/validation/list.schema";
import { HTTP_STATUS } from "../../errors/httpStatus.const";
import { parseInput } from "../../http/parseInput";
import type { AuthenticatedSession } from "../auth/session.service";
import { createBank, getBank, listBanks, updateBank } from "./banks.service";

export async function handleList(req: Request, res: Response): Promise<void> {
  const body: ListResponse<BankListItem> = await listBanks(parseInput(bankListQuerySchema, req.query));
  res.json(body);
}

export async function handleDetails(req: Request, res: Response): Promise<void> {
  const body: BankDetails = await getBank(parseInput(idParamsSchema, req.params).id);
  res.json(body);
}

export async function handleCreate(req: Request, res: Response, { user }: AuthenticatedSession): Promise<void> {
  const body: CreatedBank = await createBank(user.id, parseInput(bankSchema, req.body));
  res.status(HTTP_STATUS.CREATED).json(body);
}

export async function handleUpdate(req: Request, res: Response, { user }: AuthenticatedSession): Promise<void> {
  const { id } = parseInput(idParamsSchema, req.params);
  await updateBank(user.id, id, parseInput(bankUpdateSchema, req.body));
  res.status(HTTP_STATUS.NO_CONTENT).end();
}
