import type { Request, Response } from "express";
import type { UserAccessDetails, UserAccessListItem } from "@shared/api/accessContract";
import type { ListResponse } from "@shared/api/listContract";
import { userAccessListQuerySchema, userAccessSchema } from "@shared/validation/access.schema";
import { idParamsSchema } from "@shared/validation/list.schema";
import { HTTP_STATUS } from "../../errors/httpStatus.const";
import { parseInput } from "../../http/parseInput";
import type { AuthenticatedSession } from "../auth/session.service";
import { getUserAccess, listUserAccess, updateUserAccess } from "./userAccess.service";

export async function handleList(req: Request, res: Response): Promise<void> {
  const body: ListResponse<UserAccessListItem> = await listUserAccess(parseInput(userAccessListQuerySchema, req.query));
  res.json(body);
}

export async function handleDetails(req: Request, res: Response, { user }: AuthenticatedSession): Promise<void> {
  const body: UserAccessDetails = await getUserAccess(user.id, parseInput(idParamsSchema, req.params).id);
  res.json(body);
}

export async function handleUpdate(req: Request, res: Response, { user }: AuthenticatedSession): Promise<void> {
  const { id } = parseInput(idParamsSchema, req.params);
  await updateUserAccess(user.id, id, parseInput(userAccessSchema, req.body));
  res.status(HTTP_STATUS.NO_CONTENT).end();
}
