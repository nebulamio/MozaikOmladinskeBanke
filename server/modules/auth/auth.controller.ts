import type { Request, Response } from "express";
import type { CurrentUser, RegisterResponse } from "@shared/api/authContract";
import {
  completeProfileSchema,
  emailOnlySchema,
  loginSchema,
  registerSchema,
  resetLinkTokenSchema,
  resetPasswordByLinkSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from "@shared/validation/auth.schema";
import { HTTP_STATUS } from "../../errors/httpStatus.const";
import { parseInput } from "../../http/parseInput";
import { getRequestContext } from "../../http/requestContext";
import { clearSessionCookie, readSessionCookie, setSessionCookie } from "../../http/sessionCookie";
import { resendVerification, verifyEmail, type SignedIn } from "./emailVerification.service";
import { login } from "./login.service";
import { completeProfile } from "./profileCompletion.service";
import { checkResetLink, requestPasswordReset, resetPassword, resetPasswordByLink } from "./passwordReset.service";
import { register } from "./registration.service";
import { endSession, type AuthenticatedSession } from "./session.service";

function sendSignedIn(res: Response, { token, user }: SignedIn): void {
  setSessionCookie(res, token);
  const body: CurrentUser = user;
  res.json(body);
}

export async function handleRegister(req: Request, res: Response): Promise<void> {
  const body: RegisterResponse = await register(parseInput(registerSchema, req.body), getRequestContext(req));
  res.status(HTTP_STATUS.CREATED).json(body);
}

export async function handleVerifyEmail(req: Request, res: Response): Promise<void> {
  sendSignedIn(res, await verifyEmail(parseInput(verifyEmailSchema, req.body), getRequestContext(req)));
}

export async function handleResendVerification(req: Request, res: Response): Promise<void> {
  await resendVerification(parseInput(emailOnlySchema, req.body).email, getRequestContext(req));
  res.status(HTTP_STATUS.NO_CONTENT).end();
}

export async function handleLogin(req: Request, res: Response): Promise<void> {
  sendSignedIn(res, await login(parseInput(loginSchema, req.body), getRequestContext(req)));
}

/** Odjava uspijeva i kad je sesija već istekla: kolačić se uvijek briše. */
export async function handleLogout(req: Request, res: Response): Promise<void> {
  const token = readSessionCookie(req);
  if (token !== undefined) await endSession(token, getRequestContext(req));
  clearSessionCookie(res);
  res.status(HTTP_STATUS.NO_CONTENT).end();
}

export async function handleMe(_req: Request, res: Response, session: AuthenticatedSession): Promise<void> {
  const body: CurrentUser = session.user;
  res.json(body);
}

export async function handleCompleteProfile(req: Request, res: Response, session: AuthenticatedSession): Promise<void> {
  const body: CurrentUser = await completeProfile(session.user.id, parseInput(completeProfileSchema, req.body));
  res.json(body);
}

export async function handleForgotPassword(req: Request, res: Response): Promise<void> {
  await requestPasswordReset(parseInput(emailOnlySchema, req.body).email, getRequestContext(req));
  res.status(HTTP_STATUS.NO_CONTENT).end();
}

export async function handleResetPassword(req: Request, res: Response): Promise<void> {
  await resetPassword(parseInput(resetPasswordSchema, req.body), getRequestContext(req));
  res.status(HTTP_STATUS.NO_CONTENT).end();
}

export async function handleResetPasswordByLink(req: Request, res: Response): Promise<void> {
  await resetPasswordByLink(parseInput(resetPasswordByLinkSchema, req.body), getRequestContext(req));
  res.status(HTTP_STATUS.NO_CONTENT).end();
}

export async function handleCheckResetLink(req: Request, res: Response): Promise<void> {
  // Neispravan oblik (npr. odsječen link) nije greška polja, nego isti odgovor kao istekao link.
  const { data } = resetLinkTokenSchema.safeParse(req.body);
  await checkResetLink(data?.token, getRequestContext(req));
  res.status(HTTP_STATUS.NO_CONTENT).end();
}
