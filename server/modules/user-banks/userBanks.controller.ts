import type { Request, Response } from "express";
import type { ListResponse } from "@shared/api/listContract";
import type { UserBanks } from "@shared/api/userBanksContract";
import { yearQuerySchema } from "@shared/validation/bankTeam.schema";
import { idParamsSchema } from "@shared/validation/list.schema";
import { userBanksListQuerySchema, userBanksSchema } from "@shared/validation/userBanks.schema";
import { HTTP_STATUS } from "../../errors/httpStatus.const";
import { parseInput } from "../../http/parseInput";
import type { AuthenticatedSession } from "../auth/session.service";
import { getUserBanks, listUserBanks, updateUserBanks } from "./userBanks.service";

export async function handleList(req: Request, res: Response): Promise<void> {
  const body: ListResponse<UserBanks> = await listUserBanks(parseInput(userBanksListQuerySchema, req.query));
  res.json(body);
}

export async function handleDetails(req: Request, res: Response): Promise<void> {
  const { id } = parseInput(idParamsSchema, req.params);
  const body: UserBanks = await getUserBanks(id, parseInput(yearQuerySchema, req.query).year);
  res.json(body);
}

export async function handleUpdate(req: Request, res: Response, { user }: AuthenticatedSession): Promise<void> {
  const { id } = parseInput(idParamsSchema, req.params);
  await updateUserBanks(user.id, id, parseInput(userBanksSchema, req.body));
  res.status(HTTP_STATUS.NO_CONTENT).end();
}
