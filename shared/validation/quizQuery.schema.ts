import { z } from "zod";
import { QUIZ_RESPONDENT, QUIZ_RESULT_TYPE, QUIZ_STATUS, QUIZ_TYPE } from "../constants/quiz.const";
import { dateParam, idSchema, listQuerySchema, optionalParam } from "./list.schema";

export const quizListQuerySchema = listQuerySchema.extend({
  type: optionalParam(z.enum(QUIZ_TYPE)),
  status: optionalParam(z.enum(QUIZ_STATUS)),
});
export type QuizListQuery = z.infer<typeof quizListQuerySchema>;

/** Aktivne banke, a uz `quizId` i one koje kviz već ima. */
export const quizBankOptionsQuerySchema = z.object({ quizId: optionalParam(idSchema) });

/** Filteri popunjenih kvizova; isti važe za listu, analitiku i Excel. */
export const quizSubmissionFilterSchema = z.object({
  quizId: idSchema,
  respondent: optionalParam(z.enum(QUIZ_RESPONDENT)),
  resultType: optionalParam(z.enum(QUIZ_RESULT_TYPE)),
  bankId: optionalParam(idSchema),
  q: listQuerySchema.shape.q,
  submittedFrom: dateParam,
  submittedTo: dateParam,
});
export type QuizSubmissionFilter = z.infer<typeof quizSubmissionFilterSchema>;

export const quizSubmissionListQuerySchema = quizSubmissionFilterSchema.extend({
  page: listQuerySchema.shape.page,
  pageSize: listQuerySchema.shape.pageSize,
});
export type QuizSubmissionListQuery = z.infer<typeof quizSubmissionListQuerySchema>;
