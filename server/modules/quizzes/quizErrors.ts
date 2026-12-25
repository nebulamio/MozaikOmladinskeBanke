import { ErrorKey, type ErrorKeyValue } from "@shared/constants/errorKeys.const";
import { AppError } from "../../errors/AppError";
import { HTTP_STATUS } from "../../errors/httpStatus.const";

const { QUIZ, VALIDATION, COMMON } = ErrorKey;

const conflict = (message: string, errorKey: ErrorKeyValue) => new AppError(message, HTTP_STATUS.CONFLICT, errorKey);

export const quizNotFound = () => new AppError("Quiz not found", HTTP_STATUS.NOT_FOUND, QUIZ.NOT_FOUND);
/** Za javne rute; „Osvježi listu“ iz `quizNotFound` nema smisla osobi koja popunjava kviz. */
export const quizNotAvailable = () => new AppError("Quiz is not published", HTTP_STATUS.NOT_FOUND, QUIZ.NOT_AVAILABLE);
export const quizSubmissionNotFound = () =>
  new AppError("Quiz submission not found", HTTP_STATUS.NOT_FOUND, QUIZ.SUBMISSION_NOT_FOUND);

export const quizSlugTaken = () => conflict("Quiz slug is already taken", QUIZ.SLUG_TAKEN);
export const quizVersionConflict = () => conflict("Quiz was changed by someone else", QUIZ.VERSION_CONFLICT);
export const quizHasSubmissions = () => conflict("Quiz has submissions", QUIZ.HAS_SUBMISSIONS);
export const quizItemInSubmissions = () => conflict("Removed quiz item is used in submissions", QUIZ.ITEM_IN_SUBMISSIONS);
export const quizStatusNotAllowed = () => conflict("Quiz cannot move to this status", QUIZ.STATUS_NOT_ALLOWED);
export const quizSlugRequired = () => conflict("Published quiz needs a slug", QUIZ.SLUG_REQUIRED);
export const quizBanksRequired = () => conflict("Published recruitment quiz needs a bank", QUIZ.BANKS_REQUIRED);
export const quizBankNotAvailable = () => conflict("Bank is not offered in this quiz", QUIZ.BANK_NOT_AVAILABLE);
export const quizEmailHasAccount = () => conflict("Email belongs to an account", QUIZ.EMAIL_HAS_ACCOUNT);
export const quizChangedWhileFilling = () => conflict("Quiz was changed while filling in", QUIZ.CHANGED_WHILE_FILLING);
export const quizAnswersInvalid = () => conflict("Answers do not match the quiz", QUIZ.ANSWERS_INVALID);
export const tooManySubmissionsToExport = () => conflict("Too many submissions to export", QUIZ.TOO_MANY_TO_EXPORT);

export const quizSignInRequired = () =>
  new AppError("Quiz requires sign-in", HTTP_STATUS.UNAUTHORIZED, QUIZ.SIGN_IN_REQUIRED);

export const quizEmailRequired = () =>
  new AppError("Visitor email is required", HTTP_STATUS.BAD_REQUEST, COMMON.VALIDATION_FAILED, {
    email: VALIDATION.EMAIL_REQUIRED,
  });

/** Stavka s ID-om koji ne pripada kvizu; forma to ne može poslati. */
export const quizItemUnknown = () =>
  new AppError("Quiz item does not belong to this quiz", HTTP_STATUS.BAD_REQUEST, COMMON.BAD_REQUEST);
