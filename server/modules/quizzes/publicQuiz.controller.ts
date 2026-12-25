import type { Request, Response } from "express";
import type { PublicQuiz, QuizEmailCheck, QuizOutcome } from "@shared/api/quizContract";
import { quizEmailSchema, quizSubmissionSchema } from "@shared/validation/quizSubmission.schema";
import { slugParamsSchema } from "@shared/validation/slug.schema";
import { HTTP_STATUS } from "../../errors/httpStatus.const";
import { parseInput } from "../../http/parseInput";
import { getRequestContext } from "../../http/requestContext";
import { findSession } from "../../http/route";
import {
  checkVisitorEmail,
  consumeEmailCheckLimit,
  consumeSubmissionLimit,
  getPublicQuiz,
  submitQuiz,
} from "./publicQuiz.service";
import { quizNotAvailable } from "./quizErrors";

/** Adresa neispravnog oblika nije nijedan kviz, pa posjetilac vidi „Stranica ne postoji“. */
function readQuizSlug(req: Request): string {
  const params = slugParamsSchema.safeParse(req.params);
  if (!params.success) throw quizNotAvailable();
  return params.data.slug;
}

const findUser = async (req: Request) => (await findSession(req))?.user ?? null;

export async function handleDetails(req: Request, res: Response): Promise<void> {
  const body: PublicQuiz = await getPublicQuiz(readQuizSlug(req), await findUser(req));
  res.json(body);
}

export async function handleEmailCheck(req: Request, res: Response): Promise<void> {
  await consumeEmailCheckLimit(getRequestContext(req));
  const { email } = parseInput(quizEmailSchema, req.body);
  const body: QuizEmailCheck = await checkVisitorEmail(readQuizSlug(req), email);
  res.json(body);
}

export async function handleSubmit(req: Request, res: Response): Promise<void> {
  const user = await findUser(req);
  await consumeSubmissionLimit(user, getRequestContext(req));
  const body: QuizOutcome = await submitQuiz(readQuizSlug(req), parseInput(quizSubmissionSchema, req.body), user);
  res.status(HTTP_STATUS.CREATED).json(body);
}
