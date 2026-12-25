import type { ListResponse } from "@shared/api/listContract";
import type {
  CreatedQuiz,
  PublicQuiz,
  QuizBank,
  QuizDetails,
  QuizEmailCheck,
  QuizListItem,
  QuizOption,
  QuizOutcome,
  QuizStats,
  QuizSubmissionDetails,
  QuizSubmissionListItem,
  QuizSubmissionQuiz,
} from "@shared/api/quizContract";
import { API_ROUTES, withId, withSlug } from "@shared/constants/apiRoutes.const";
import type { QuizStatus } from "@shared/constants/quiz.const";
import type { QuizBanksInput, QuizDuplicateInput, QuizInput, QuizUpdate } from "@shared/validation/quiz.schema";
import type { QuizListQuery, QuizSubmissionFilter, QuizSubmissionListQuery } from "@shared/validation/quizQuery.schema";
import type { QuizEmailInput, QuizSubmissionInput } from "@shared/validation/quizSubmission.schema";
import { apiDelete, apiDownload, apiGet, apiPost, apiPut } from "../../api/apiClient";

const { QUIZZES, QUIZ_SUBMISSIONS, PUBLIC_QUIZZES } = API_ROUTES;

export const fetchQuizzes = (query: Partial<QuizListQuery>) => apiGet<ListResponse<QuizListItem>>(QUIZZES.LIST, query);
export const fetchQuiz = (id: number) => apiGet<QuizDetails>(withId(QUIZZES.DETAILS, id));
export const createQuiz = (input: QuizInput) => apiPost<CreatedQuiz>(QUIZZES.LIST, input);
export const updateQuiz = (id: number, input: QuizUpdate) => apiPut(withId(QUIZZES.DETAILS, id), input);
export const deleteQuiz = (id: number) => apiDelete(withId(QUIZZES.DETAILS, id));
export const updateQuizStatus = (id: number, status: QuizStatus) => apiPut(withId(QUIZZES.STATUS, id), { status });
export const duplicateQuiz = (id: number, input: QuizDuplicateInput) =>
  apiPost<CreatedQuiz>(withId(QUIZZES.DUPLICATE, id), input);
export const saveQuizBanks = (id: number, input: QuizBanksInput) => apiPut(withId(QUIZZES.BANKS, id), input);
export const fetchQuizBankOptions = (quizId: number) => apiGet<QuizBank[]>(QUIZZES.BANK_OPTIONS, { quizId });
export const fetchQuizOptions = () => apiGet<QuizOption[]>(QUIZZES.OPTIONS);

export const fetchSubmissionQuizzes = () => apiGet<QuizSubmissionQuiz[]>(QUIZ_SUBMISSIONS.QUIZZES);
export const fetchSubmissions = (query: Partial<QuizSubmissionListQuery>) =>
  apiGet<ListResponse<QuizSubmissionListItem>>(QUIZ_SUBMISSIONS.LIST, query);
export const fetchSubmission = (id: number) => apiGet<QuizSubmissionDetails>(withId(QUIZ_SUBMISSIONS.DETAILS, id));
export const fetchQuizStats = (filter: Partial<QuizSubmissionFilter>) => apiGet<QuizStats>(QUIZ_SUBMISSIONS.STATS, filter);
export const downloadSubmissions = (filter: Partial<QuizSubmissionFilter>, fileName: string) =>
  apiDownload(QUIZ_SUBMISSIONS.EXPORT, fileName, filter);
export const downloadSubmission = (id: number, fileName: string) =>
  apiDownload(withId(QUIZ_SUBMISSIONS.PDF, id), fileName);

export const fetchPublicQuiz = (slug: string) => apiGet<PublicQuiz>(withSlug(PUBLIC_QUIZZES.DETAILS, slug));
export const checkQuizEmail = (slug: string, input: QuizEmailInput) =>
  apiPost<QuizEmailCheck>(withSlug(PUBLIC_QUIZZES.EMAIL_CHECK, slug), input);
export const submitQuiz = (slug: string, input: QuizSubmissionInput) =>
  apiPost<QuizOutcome>(withSlug(PUBLIC_QUIZZES.SUBMISSIONS, slug), input);
