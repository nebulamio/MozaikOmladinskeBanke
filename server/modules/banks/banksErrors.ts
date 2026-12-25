import { ErrorKey } from "@shared/constants/errorKeys.const";
import { AppError } from "../../errors/AppError";
import { HTTP_STATUS } from "../../errors/httpStatus.const";

export const bankNotFound = () => new AppError("Bank not found", HTTP_STATUS.NOT_FOUND, ErrorKey.BANK.NOT_FOUND);

export const bankPlaceTaken = () =>
  new AppError("Bank with this place already exists", HTTP_STATUS.CONFLICT, ErrorKey.BANK.PLACE_TAKEN);

export const bankCodeTaken = () =>
  new AppError("Bank code is already taken", HTTP_STATUS.CONFLICT, ErrorKey.BANK.CODE_TAKEN);

export const bankSlugTaken = () =>
  new AppError("Bank page address is already taken", HTTP_STATUS.CONFLICT, ErrorKey.BANK.SLUG_TAKEN);

export const bankVersionConflict = () =>
  new AppError("Bank was changed by someone else", HTTP_STATUS.CONFLICT, ErrorKey.BANK.VERSION_CONFLICT);

export const bankYearNotFound = () =>
  new AppError("Bank has no such year", HTTP_STATUS.NOT_FOUND, ErrorKey.BANK.YEAR_NOT_FOUND);

export const bankYearNotNext = () =>
  new AppError("Year is not the next year of the bank", HTTP_STATUS.CONFLICT, ErrorKey.BANK.YEAR_NOT_NEXT);

export const bankYearTooFar = () =>
  new AppError("Bank year is too far ahead", HTTP_STATUS.CONFLICT, ErrorKey.BANK.YEAR_TOO_FAR);
