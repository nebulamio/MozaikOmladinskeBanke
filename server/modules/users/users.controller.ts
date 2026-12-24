import type { Request, Response } from "express";
import type { AccessHistoryItem, CreatedUser, UserDetails, UserListItem } from "@shared/api/accessContract";
import type { ListResponse } from "@shared/api/listContract";
import { USER_STATUS, type UserStatus } from "@shared/constants/user.const";
import {
  accessHistoryQuerySchema,
  createUserSchema,
  updateUserSchema,
  userListQuerySchema,
} from "@shared/validation/user.schema";
import { idParamsSchema } from "@shared/validation/list.schema";
import { HTTP_STATUS } from "../../errors/httpStatus.const";
import { parseInput } from "../../http/parseInput";
import type { AuthenticatedSession } from "../auth/session.service";
import { createUser, updateUser } from "./userAccount.service";
import { listAccessHistory } from "./userAccessHistory.service";
import { deleteUser } from "./userDeletion.service";
import { sendPasswordResetLink } from "./userPasswordReset.service";
import { getUserDetails, listUsers, setUserStatus } from "./users.service";

const readUserId = (req: Request) => parseInput(idParamsSchema, req.params).id;

export async function handleList(req: Request, res: Response): Promise<void> {
  const body: ListResponse<UserListItem> = await listUsers(parseInput(userListQuerySchema, req.query));
  res.json(body);
}

export async function handleDetails(req: Request, res: Response): Promise<void> {
  const body: UserDetails = await getUserDetails(readUserId(req));
  res.json(body);
}

function handleStatusChange(status: UserStatus) {
  return async (req: Request, res: Response, session: AuthenticatedSession): Promise<void> => {
    await setUserStatus(session.user.id, readUserId(req), status);
    res.status(HTTP_STATUS.NO_CONTENT).end();
  };
}

export const handleSuspend = handleStatusChange(USER_STATUS.SUSPENDED);
export const handleActivate = handleStatusChange(USER_STATUS.ACTIVE);

export async function handleCreate(req: Request, res: Response, session: AuthenticatedSession): Promise<void> {
  const body: CreatedUser = await createUser(session.user.id, parseInput(createUserSchema, req.body));
  res.status(HTTP_STATUS.CREATED).json(body);
}

export async function handleUpdate(req: Request, res: Response, session: AuthenticatedSession): Promise<void> {
  await updateUser(session.user.id, readUserId(req), parseInput(updateUserSchema, req.body));
  res.status(HTTP_STATUS.NO_CONTENT).end();
}

export async function handlePasswordReset(req: Request, res: Response, session: AuthenticatedSession): Promise<void> {
  await sendPasswordResetLink(session.user.id, readUserId(req));
  res.status(HTTP_STATUS.NO_CONTENT).end();
}

export async function handleDelete(req: Request, res: Response, session: AuthenticatedSession): Promise<void> {
  await deleteUser(session.user.id, readUserId(req));
  res.status(HTTP_STATUS.NO_CONTENT).end();
}

export async function handleAccessHistory(req: Request, res: Response): Promise<void> {
  const query = parseInput(accessHistoryQuerySchema, req.query);
  const body: ListResponse<AccessHistoryItem> = await listAccessHistory(readUserId(req), query);
  res.json(body);
}
