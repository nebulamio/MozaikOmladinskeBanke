import { ACTION } from "@shared/access/catalog";
import { PAGE_SCREEN_ACTION } from "@shared/access/publicPageAccess";
import { API_ROUTES } from "@shared/constants/apiRoutes.const";
import { actionRoute, publicRoute, type RouteDefinition } from "../../http/route";
import * as publicQuiz from "./publicQuiz.controller";
import * as submissions from "./quizSubmissions.controller";
import * as quizzes from "./quizzes.controller";

const { QUIZZES, QUIZ_SUBMISSIONS, PUBLIC_QUIZZES } = API_ROUTES;

/** Kviz se u blok bira na javnoj stranici ili u članku, pa ne traži ekran Kvizovi. */
const BLOCK_EDIT_ACTIONS = [...Object.values(PAGE_SCREEN_ACTION), ACTION.ARTICLES_EDIT];

export const quizzesRoutes: readonly RouteDefinition[] = [
  actionRoute("get", QUIZZES.LIST, ACTION.QUIZZES_VIEW, quizzes.handleList),
  actionRoute("post", QUIZZES.LIST, ACTION.QUIZZES_EDIT, quizzes.handleCreate),
  actionRoute("get", QUIZZES.DETAILS, ACTION.QUIZZES_VIEW, quizzes.handleDetails),
  actionRoute("put", QUIZZES.DETAILS, ACTION.QUIZZES_EDIT, quizzes.handleUpdate),
  actionRoute("delete", QUIZZES.DETAILS, ACTION.QUIZZES_DELETE, quizzes.handleDelete),
  actionRoute("put", QUIZZES.STATUS, ACTION.QUIZZES_PUBLISH, quizzes.handleStatus),
  actionRoute("post", QUIZZES.DUPLICATE, ACTION.QUIZZES_EDIT, quizzes.handleDuplicate),
  actionRoute("put", QUIZZES.BANKS, ACTION.QUIZZES_EDIT, quizzes.handleBanks),
  actionRoute("get", QUIZZES.BANK_OPTIONS, ACTION.QUIZZES_EDIT, quizzes.handleBankOptions),
  actionRoute("get", QUIZZES.OPTIONS, BLOCK_EDIT_ACTIONS, quizzes.handleOptions),

  // Lični podaci osoba koje su popunile kviz: poseban ekran i posebne akcije.
  actionRoute("get", QUIZ_SUBMISSIONS.LIST, ACTION.QUIZ_RESULTS_VIEW, submissions.handleList),
  actionRoute("get", QUIZ_SUBMISSIONS.QUIZZES, ACTION.QUIZ_RESULTS_VIEW, submissions.handleQuizzes),
  actionRoute("get", QUIZ_SUBMISSIONS.STATS, ACTION.QUIZ_RESULTS_VIEW, submissions.handleStats),
  actionRoute("get", QUIZ_SUBMISSIONS.DETAILS, ACTION.QUIZ_RESULTS_VIEW, submissions.handleDetails),
  actionRoute("get", QUIZ_SUBMISSIONS.EXPORT, ACTION.QUIZ_RESULTS_EXPORT, submissions.handleExport),
  actionRoute("get", QUIZ_SUBMISSIONS.PDF, ACTION.QUIZ_RESULTS_EXPORT, submissions.handlePdf),

  // Kviz popunjava i posjetilac; da li smije, odlučuje sam kviz.
  publicRoute("get", PUBLIC_QUIZZES.DETAILS, publicQuiz.handleDetails),
  publicRoute("post", PUBLIC_QUIZZES.EMAIL_CHECK, publicQuiz.handleEmailCheck),
  publicRoute("post", PUBLIC_QUIZZES.SUBMISSIONS, publicQuiz.handleSubmit),
];
