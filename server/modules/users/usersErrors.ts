import { ErrorKey } from "@shared/constants/errorKeys.const";
import { AppError } from "../../errors/AppError";
import { HTTP_STATUS } from "../../errors/httpStatus.const";

export const userEmailTaken = () =>
  new AppError("Email belongs to another account", HTTP_STATUS.CONFLICT, ErrorKey.USER.EMAIL_TAKEN);

export const userSuspended = () => new AppError("Account is suspended", HTTP_STATUS.CONFLICT, ErrorKey.USER.SUSPENDED);

export const resetEmailNotSent = () =>
  new AppError("Password reset email was not sent", HTTP_STATUS.INTERNAL_SERVER_ERROR, ErrorKey.USER.RESET_EMAIL_NOT_SENT);

export const personalDataMismatch = () =>
  new AppError("Personal data does not match the account", HTTP_STATUS.CONFLICT, ErrorKey.USER.PERSONAL_DATA_MISMATCH);

export const userNotFound = () => new AppError("User not found", HTTP_STATUS.NOT_FOUND, ErrorKey.USER.NOT_FOUND);
