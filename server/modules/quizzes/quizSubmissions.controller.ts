import type { Request, Response } from "express";
import type { ListResponse } from "@shared/api/listContract";
import type {
  QuizStats,
  QuizSubmissionDetails,
  QuizSubmissionListItem,
  QuizSubmissionQuiz,
} from "@shared/api/quizContract";
import { idParamsSchema } from "@shared/validation/list.schema";
import { quizSubmissionFilterSchema, quizSubmissionListQuerySchema } from "@shared/validation/quizQuery.schema";
import { parseInput } from "../../http/parseInput";
import { prepareExport, writeExport } from "./quizExcel.service";
import { buildSubmissionPdf } from "./quizPdf.service";
import { getSubmission, getSubmissionStats, listSubmissionQuizzes, listSubmissions } from "./quizSubmissions.service";

const submissionId = (req: Request) => parseInput(idParamsSchema, req.params).id;

export async function handleList(req: Request, res: Response): Promise<void> {
  const body: ListResponse<QuizSubmissionListItem> = await listSubmissions(
    parseInput(quizSubmissionListQuerySchema, req.query),
  );
  res.json(body);
}

export async function handleQuizzes(_req: Request, res: Response): Promise<void> {
  const body: QuizSubmissionQuiz[] = await listSubmissionQuizzes();
  res.json(body);
}

export async function handleDetails(req: Request, res: Response): Promise<void> {
  const body: QuizSubmissionDetails = await getSubmission(submissionId(req));
  res.json(body);
}

export async function handleStats(req: Request, res: Response): Promise<void> {
  const body: QuizStats = await getSubmissionStats(parseInput(quizSubmissionFilterSchema, req.query));
  res.json(body);
}

/** Naziv fajla daje klijent, na jeziku osobe. */
export async function handleExport(req: Request, res: Response): Promise<void> {
  const data = await prepareExport(parseInput(quizSubmissionFilterSchema, req.query));
  res.type("xlsx");
  await writeExport(data, res);
}

export async function handlePdf(req: Request, res: Response): Promise<void> {
  res.type("pdf").send(await buildSubmissionPdf(submissionId(req)));
}
