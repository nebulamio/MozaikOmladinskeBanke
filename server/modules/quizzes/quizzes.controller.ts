import type { Request, Response } from "express";
import type { ListResponse } from "@shared/api/listContract";
import type { CreatedQuiz, QuizBank, QuizDetails, QuizListItem, QuizOption } from "@shared/api/quizContract";
import { idParamsSchema } from "@shared/validation/list.schema";
import {
  quizBanksSchema,
  quizDuplicateSchema,
  quizSchema,
  quizStatusSchema,
  quizUpdateSchema,
} from "@shared/validation/quiz.schema";
import { quizBankOptionsQuerySchema, quizListQuerySchema } from "@shared/validation/quizQuery.schema";
import { HTTP_STATUS } from "../../errors/httpStatus.const";
import { parseInput } from "../../http/parseInput";
import type { AuthenticatedSession } from "../auth/session.service";
import {
  changeQuizStatus,
  createQuiz,
  deleteQuiz,
  duplicateQuiz,
  getQuiz,
  listQuizBankOptions,
  listQuizOptions,
  listQuizzes,
  setQuizBanks,
  updateQuiz,
} from "./quizzes.service";

const quizId = (req: Request) => parseInput(idParamsSchema, req.params).id;

export async function handleList(req: Request, res: Response): Promise<void> {
  const body: ListResponse<QuizListItem> = await listQuizzes(parseInput(quizListQuerySchema, req.query));
  res.json(body);
}

export async function handleDetails(req: Request, res: Response): Promise<void> {
  const body: QuizDetails = await getQuiz(quizId(req));
  res.json(body);
}

export async function handleCreate(req: Request, res: Response, { user }: AuthenticatedSession): Promise<void> {
  const body: CreatedQuiz = await createQuiz(user.id, parseInput(quizSchema, req.body));
  res.status(HTTP_STATUS.CREATED).json(body);
}

export async function handleUpdate(req: Request, res: Response, { user }: AuthenticatedSession): Promise<void> {
  await updateQuiz(user.id, quizId(req), parseInput(quizUpdateSchema, req.body));
  res.status(HTTP_STATUS.NO_CONTENT).end();
}

export async function handleDelete(req: Request, res: Response, { user }: AuthenticatedSession): Promise<void> {
  await deleteQuiz(user.id, quizId(req));
  res.status(HTTP_STATUS.NO_CONTENT).end();
}

export async function handleStatus(req: Request, res: Response, { user }: AuthenticatedSession): Promise<void> {
  await changeQuizStatus(user.id, quizId(req), parseInput(quizStatusSchema, req.body).status);
  res.status(HTTP_STATUS.NO_CONTENT).end();
}

export async function handleDuplicate(req: Request, res: Response, { user }: AuthenticatedSession): Promise<void> {
  const body: CreatedQuiz = await duplicateQuiz(user.id, quizId(req), parseInput(quizDuplicateSchema, req.body));
  res.status(HTTP_STATUS.CREATED).json(body);
}

export async function handleBanks(req: Request, res: Response, { user }: AuthenticatedSession): Promise<void> {
  await setQuizBanks(user.id, quizId(req), parseInput(quizBanksSchema, req.body));
  res.status(HTTP_STATUS.NO_CONTENT).end();
}

export async function handleBankOptions(req: Request, res: Response): Promise<void> {
  const body: QuizBank[] = await listQuizBankOptions(parseInput(quizBankOptionsQuerySchema, req.query).quizId);
  res.json(body);
}

export async function handleOptions(_req: Request, res: Response): Promise<void> {
  const body: QuizOption[] = await listQuizOptions();
  res.json(body);
}
