import type { Request, Response } from "express";
import type { UserDetails, UserListItem } from "@shared/api/accessContract";
import type { ListResponse } from "@shared/api/listContract";
import { USER_STATUS, type UserStatus } from "@shared/constants/user.const";
import { userListQuerySchema } from "@shared/validation/access.schema";
import { idParamsSchema } from "@shared/validation/list.schema";
import { HTTP_STATUS } from "../../errors/httpStatus.const";
import { parseInput } from "../../http/parseInput";
import type { AuthenticatedSession } from "../auth/session.service";
import { getUserDetails, listUsers, setUserStatus } from "./users.service";

export async function handleList(req: Request, res: Response): Promise<void> {
  const body: ListResponse<UserListItem> = await listUsers(parseInput(userListQuerySchema, req.query));
  res.json(body);
}

export async function handleDetails(req: Request, res: Response): Promise<void> {
  const body: UserDetails = await getUserDetails(parseInput(idParamsSchema, req.params).id);
  res.json(body);
}

function handleStatusChange(status: UserStatus) {
  return async (req: Request, res: Response, session: AuthenticatedSession): Promise<void> => {
    await setUserStatus(session.user.id, parseInput(idParamsSchema, req.params).id, status);
    res.status(HTTP_STATUS.NO_CONTENT).end();
  };
}

export const handleSuspend = handleStatusChange(USER_STATUS.SUSPENDED);
export const handleActivate = handleStatusChange(USER_STATUS.ACTIVE);
