import type { Request, Response } from "express";
import type { z } from "zod";
import { idParamsSchema } from "@shared/validation/list.schema";
import { HTTP_STATUS } from "../../errors/httpStatus.const";
import { parseInput } from "../../http/parseInput";
import { getRequestContext } from "../../http/requestContext";
import type { AuthenticatedSession } from "../auth/session.service";
import type { SecurityActor } from "./securityActor";

type Handler = (req: Request, res: Response, session: AuthenticatedSession) => Promise<void>;

const actorOf = (req: Request, { user }: AuthenticatedSession): SecurityActor => ({
  userId: user.id,
  context: getRequestContext(req),
});
const idOf = (req: Request): number => parseInput(idParamsSchema, req.params).id;

/** Ekrani Sigurnosti imaju po nekoliko lista s istim radnjama; ovdje je zajednički dio: čitanje zahtjeva i odgovor. */
export function handleRead<TSchema extends z.ZodType, TResult>(
  schema: TSchema,
  read: (query: z.infer<TSchema>) => Promise<TResult>,
): Handler {
  return async (req, res) => {
    res.json(await read(parseInput(schema, req.query)));
  };
}

/** Čitanje bez parametara. */
export function handleGet<TResult>(read: () => Promise<TResult>): Handler {
  return async (_req, res) => {
    res.json(await read());
  };
}

/** Vraća rezultat dodavanja ako ga ima. */
export function handleCreate<TSchema extends z.ZodType, TResult>(
  schema: TSchema,
  create: (actor: SecurityActor, input: z.infer<TSchema>) => Promise<TResult>,
): Handler {
  return async (req, res, session) => {
    const created = await create(actorOf(req, session), parseInput(schema, req.body));
    res.status(HTTP_STATUS.CREATED).json(created ?? {});
  };
}

export function handleUpdate<TSchema extends z.ZodType>(
  schema: TSchema,
  update: (actor: SecurityActor, id: number, input: z.infer<TSchema>) => Promise<void>,
): Handler {
  return async (req, res, session) => {
    await update(actorOf(req, session), idOf(req), parseInput(schema, req.body));
    res.status(HTTP_STATUS.NO_CONTENT).end();
  };
}

/** Radnja nad jednim redom bez tijela zahtjeva: uklanjanje ili označavanje. */
export function handleAction(act: (actor: SecurityActor, id: number) => Promise<void>): Handler {
  return async (req, res, session) => {
    await act(actorOf(req, session), idOf(req));
    res.status(HTTP_STATUS.NO_CONTENT).end();
  };
}
