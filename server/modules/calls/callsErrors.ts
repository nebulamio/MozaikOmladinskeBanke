import { ErrorKey } from "@shared/constants/errorKeys.const";
import { AppError } from "../../errors/AppError";
import { HTTP_STATUS } from "../../errors/httpStatus.const";

export const callNotFound = () => new AppError("Call not found", HTTP_STATUS.NOT_FOUND, ErrorKey.CALL.NOT_FOUND);

export const callSlugTaken = () =>
  new AppError("Call slug is already taken", HTTP_STATUS.CONFLICT, ErrorKey.CALL.SLUG_TAKEN);

export const callVersionConflict = () =>
  new AppError("Call was changed by someone else", HTTP_STATUS.CONFLICT, ErrorKey.CALL.VERSION_CONFLICT);

export const callBankNotEligible = () =>
  new AppError("Bank is not active or has no such year", HTTP_STATUS.CONFLICT, ErrorKey.CALL.BANK_NOT_ELIGIBLE);

export const callPageVersionConflict = () =>
  new AppError("Call page was changed by someone else", HTTP_STATUS.CONFLICT, ErrorKey.PUBLIC_PAGE.VERSION_CONFLICT);

export const callPageUnreadable = () =>
  new AppError("Saved call page content is unreadable", HTTP_STATUS.CONFLICT, ErrorKey.PUBLIC_PAGE.CONTENT_UNREADABLE);
