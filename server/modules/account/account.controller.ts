import type { Request, Response } from "express";
import type { NotificationPreferences, OwnProfile } from "@shared/api/accountContract";
import {
  changePasswordSchema,
  confirmPasswordSchema,
  notificationPreferencesSchema,
  updateProfileSchema,
} from "@shared/validation/account.schema";
import { HTTP_STATUS } from "../../errors/httpStatus.const";
import { parseInput } from "../../http/parseInput";
import { clearSessionCookie } from "../../http/sessionCookie";
import type { AuthenticatedSession } from "../auth/session.service";
import { changePassword, deactivateOwnAccount } from "./accountSecurity.service";
import { getNotificationPreferences, updateNotificationPreferences } from "./notificationPreferences.service";
import { getOwnProfile, updateOwnProfile } from "./ownProfile.service";

// Osoba je uvijek ona iz sesije; nijedna ruta ne prima tuđi id.

export async function handleGetProfile(_req: Request, res: Response, session: AuthenticatedSession): Promise<void> {
  const body: OwnProfile = await getOwnProfile(session.user.id);
  res.json(body);
}

export async function handleUpdateProfile(req: Request, res: Response, session: AuthenticatedSession): Promise<void> {
  await updateOwnProfile(session.user.id, parseInput(updateProfileSchema, req.body));
  res.status(HTTP_STATUS.NO_CONTENT).end();
}

export async function handleGetNotificationPreferences(
  _req: Request,
  res: Response,
  session: AuthenticatedSession,
): Promise<void> {
  const body: NotificationPreferences = await getNotificationPreferences(session.user.id);
  res.json(body);
}

export async function handleUpdateNotificationPreferences(
  req: Request,
  res: Response,
  session: AuthenticatedSession,
): Promise<void> {
  await updateNotificationPreferences(session.user.id, parseInput(notificationPreferencesSchema, req.body));
  res.status(HTTP_STATUS.NO_CONTENT).end();
}

export async function handleChangePassword(req: Request, res: Response, session: AuthenticatedSession): Promise<void> {
  const input = parseInput(changePasswordSchema, req.body);
  await changePassword({ userId: session.user.id, sessionId: session.sessionId }, input);
  res.status(HTTP_STATUS.NO_CONTENT).end();
}

export async function handleDeactivate(req: Request, res: Response, session: AuthenticatedSession): Promise<void> {
  await deactivateOwnAccount(session.user.id, parseInput(confirmPasswordSchema, req.body).password);
  clearSessionCookie(res);
  res.status(HTTP_STATUS.NO_CONTENT).end();
}
